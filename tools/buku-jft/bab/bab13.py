from jftbuku import Bab, Hari, Kata, Teks, Ungkapan, soal

BAB = Bab(
    13, 'Rumah dan tetangga', 'Home and neighbours', 'Rumah: barang rusak, air dan listrik, dan pengumuman gedung',
    cando=[96, 156, 163, 164, 165],
    bisa=['menelepon kalau ada yang rusak di rumah', 'membaca pengumuman air dan listrik mati', 'menyapa dan minta tolong ke tetangga'],
    paw=[64, 75, 79, 85],
    hari=[
        Hari('Barang di rumah', [
            Kata('{洗濯機|せんたくき}', 'mesin cuci', 'washing machine', '{夜|よる}は {洗濯機|せんたくき}を {使|つか}わないで ください。', 'Malam hari jangan pakai mesin cuci.', 'Please don\'t use the washing machine at night.'),
            Kata('{電子|でんし}レンジ', 'microwave', 'microwave', 'コンビニの お{弁当|べんとう}を {電子|でんし}レンジで {温|あたた}めます。', 'Bekal dari toko serbaada saya hangatkan di microwave.', 'I heat a convenience store lunch in the microwave.'),
            Kata('リモコン', 'remote', 'remote control', 'エアコンの リモコンは どこですか。', 'Remote AC di mana?', 'Where is the air conditioner remote?'),
        ], [
            ('{服|ふく}が {多|おお}いので、【{洗濯機|せんたくき}】で {洗|あら}います。', 'Bajunya banyak, jadi dicuci di mesin cuci.'),
            ('テレビの 【リモコン】が こわれました。', 'Remote TV-nya rusak.'),
        ]),
        Hari('Air dan lampu', [
            Kata('{水道|すいどう}', 'air ledeng', 'water supply', '{水道|すいどう}の {水|みず}を {飲|の}んでも いいです。', 'Air ledengnya boleh diminum.', 'You can drink the tap water.'),
            Kata('{漏|も}れる', 'bocor', 'to leak', '{台所|だいどころ}で {水|みず}が {漏|も}れて います。', 'Di dapur ada air bocor.', 'Water is leaking in the kitchen.'),
            Kata('{電球|でんきゅう}', 'bohlam', 'light bulb', '{電球|でんきゅう}を {取|と}り{替|か}えました。', 'Saya sudah ganti bohlamnya.', 'I replaced the light bulb.'),
        ], [
            ('{部屋|へや}が {暗|くら}いので、{新|あたら}しい 【{電球|でんきゅう}】を {買|か}います。', 'Kamarnya gelap, jadi saya beli bohlam baru.'),
            ('お{風呂|ふろ}の {水|みず}が {下|した}の {部屋|へや}に 【{漏|も}れる】ことが あります。', 'Air kamar mandi kadang bocor ke kamar bawah.'),
        ]),
        Hari('Perbaikan', [
            Kata('{修理|しゅうり}', 'perbaikan', 'repair', 'エアコンの {修理|しゅうり}を お{願|ねが}いします。', 'Tolong perbaiki AC-nya.', 'Please repair the air conditioner.'),
            Kata('{点検|てんけん}', 'pengecekan rutin', 'inspection', '{明日|あした} エレベーターの {点検|てんけん}が あります。', 'Besok ada pengecekan lift.', 'There will be a lift inspection tomorrow.'),
            Kata('{断水|だんすい}', 'air mati', 'water cut', '{十時|じゅうじ}から {断水|だんすい}です。', 'Air mati mulai pukul 10.', 'The water will be off from 10.'),
        ], [
            ('【{断水|だんすい}】の {前|まえ}に、お{風呂|ふろ}に {入|はい}りました。', 'Saya mandi sebelum airnya mati.'),
            ('こわれた {洗濯機|せんたくき}の 【{修理|しゅうり}】は {一週間|いっしゅうかん} かかります。', 'Perbaikan mesin cuci yang rusak perlu seminggu.'),
        ]),
        Hari('Listrik dan balkon', [
            Kata('{停電|ていでん}', 'mati lampu', 'power cut', '{台風|たいふう}で {停電|ていでん}しました。', 'Lampu mati karena topan.', 'There was a power cut because of the typhoon.'),
            Kata('ベランダ', 'balkon', 'balcony', 'ベランダに {洗|あら}った {服|ふく}が あります。', 'Di balkon ada baju yang sudah dicuci.', 'There are washed clothes on the balcony.'),
            Kata('{冷凍|れいとう}', 'beku', 'frozen', '{半額|はんがく}の {肉|にく}を {冷凍|れいとう}して おきます。', 'Daging yang setengah harga saya bekukan dulu.', 'I freeze the half-price meat for later.'),
        ], [
            ('【{停電|ていでん}】で、{冷凍|れいとう}した {肉|にく}が だめに なりました。', 'Karena mati lampu, daging bekunya jadi rusak.'),
            ('{風|かぜ}が {強|つよ}いので、【ベランダ】の {物|もの}を {中|なか}に {入|い}れます。', 'Anginnya kencang, jadi barang di balkon saya masukkan.'),
        ]),
    ],
    ungkapan=[
        Ungkapan('{隣|となり}に {引|ひ}っ{越|こ}して {来|き}た エースです。', 'Saya Ace, baru pindah ke sebelah.', 'I\'m Ace. I have just moved in next door.', 'Menyapa tetangga di hari pertama.'),
        Ungkapan('エアコンが {動|うご}かないんですが。', 'AC-nya tidak menyala.', 'The air conditioner doesn\'t work.', 'Sebut barangnya, lalu {動|うご}かないんですが.'),
        Ungkapan('いつ {来|き}て いただけますか。', 'Kapan bisa datang?', 'When could you come?', 'Dipakai ke tukang atau pengelola gedung.'),
        Ungkapan('{燃|も}える ごみは {何曜日|なんようび}ですか。', 'Sampah bakar hari apa?', 'What day is burnable rubbish?', 'Aturan hari buang sampah beda di tiap daerah.'),
    ],
    dialog={
        'judul': 'Air bocor', 'konteks': 'Ace menelepon Mochi, pemilik rumah sewanya.',
        'baris': [
            ('ace', 'もしもし、{二階|にかい}の エースです。{台所|だいどころ}で {水|みず}が {漏|も}れて いるんですが。', 'Halo, saya Ace di lantai dua. Di dapur ada air bocor.', 'Hello, this is Ace on the second floor. Water is leaking in the kitchen.'),
            ('mochi', 'それは {大変|たいへん}ですね。{水道|すいどう}を {止|と}めましたか。', 'Wah, gawat. Airnya sudah dimatikan?', 'Oh no. Have you turned off the water?'),
            ('ace', 'はい、{止|と}めました。{修理|しゅうり}は いつ {来|き}て いただけますか。', 'Sudah. Kapan bisa datang untuk memperbaiki?', 'Yes, I have. When could someone come to repair it?'),
            ('mochi', '{今日|きょう}の {午後|ごご} {二時|にじ}は どうですか。', 'Hari ini pukul 2 siang bagaimana?', 'How about 2 this afternoon?'),
            ('ace', '{二時|にじ}は {仕事|しごと}です。{五時|ごじ}なら {家|いえ}に います。', 'Pukul 2 saya kerja. Kalau pukul 5 saya di rumah.', 'I am at work at 2. I will be home at 5.'),
            ('mochi', 'わかりました。じゃあ、{五時|ごじ}に {行|い}きますね。', 'Baik. Kalau begitu saya datang pukul 5.', 'OK. Then I will come at 5.'),
        ],
        'tanya': [
            ('Air bocor di kamar mandi.', False, 'Di {台所|だいどころ}, dapur.'),
            ('Ace sudah mematikan airnya.', True, 'はい、{止|と}めました.'),
            ('Mochi datang pukul 2.', False, 'Jadinya pukul 5 ({五時|ごじ}).'),
        ],
    },
    teks=[
        Teks('papan', 'Pengumuman di pintu masuk gedung.', '{断水|だんすい}の お{知|し}らせ', [
            '{水道|すいどう}の {点検|てんけん}の ため、{水|みず}が {止|と}まります。', ('{日|ひ}', '{十月|じゅうがつ} {八日|ようか}（{火|か}）'), ('{時間|じかん}', '{十時|じゅうじ}から {十二時|じゅうにじ}まで'), '{洗濯機|せんたくき}も {使|つか}えません。{電子|でんし}レンジは {使|つか}えます。',
        ], [('Kenapa airnya mati?', 'Ada pengecekan saluran air ({水道|すいどう}の {点検|てんけん})'), ('Air mati berapa jam?', 'Dua jam ({十時|じゅうじ}から {十二時|じゅうにじ}まで)')],
            '～の ため di pengumuman menunjukkan sebab.'),
        Teks('memo', 'Kertas dari tetangga di pintu.', '{隣|となり}の ミコです', [
            '{昨日|きのう}の {夜|よる}、{洗濯機|せんたくき}の {音|おと}が {大|おお}きかったです。', '{夜|よる} {九時|くじ}からは {使|つか}わないで いただけませんか。', 'よろしく お{願|ねが}いします。',
        ], [('Miko terganggu oleh apa?', 'Bunyi mesin cuci ({洗濯機|せんたくき}の {音|おと})'), ('Apa permintaan Miko?', 'Mesin cuci tidak dipakai mulai pukul 9 malam')]),
    ],
    giliran=('Ada yang rusak di kamarmu. Tulis pesan ke pemilik rumah: apa yang rusak dan kapan kamu di rumah.', '{電気|でんき}が つきません。{電球|でんきゅう}を {取|と}り{替|か}えましたが、だめでした。{土曜日|どようび}は {家|いえ}に います。', 'Lampunya tidak menyala. Bohlam sudah saya ganti, tapi tetap tidak bisa. Sabtu saya di rumah.'),
    soal=[
        soal('konteks', ['もれて', 'つれて', 'ぬれて'], ['もれる'], 'Air bocor memakai もれる.', text='すいどうの 水が（　）、下の 部屋まで 落ちました。'),
        soal('baca', ['へや', 'そと', 'にわ'], ['へや'], '部屋 dibaca へや (kamar).', text='部屋の でんしレンジが こわれました。', mark='部屋'),
        soal('kanjiPas', ['暗く', '近く', '早く'], ['くらい'], 'ていでん membuat kamar jadi 暗く (gelap).', text='ていでんで、部屋が（　）なりました。れいとうの 肉も だいじょうぶですか。'),
        soal('pilih', ['まま', 'ので', 'ほど', 'だけ'], ['つける'], '～た まま artinya dibiarkan begitu: AC dibiarkan menyala.', ask='Miko bicara dengan Ace. Pilih yang masuk ke kurung.', passage='ミコ：エアコンを つけた（　）、\n　　　出かけましたね。\nエース：あ、わすれて いました。'),
        soal('pilih', ['られて', 'させて', 'って', 'りて'], ['ふむ'], 'おこられる artinya dimarahi (bentuk pasif).', ask='Ace bercerita. Pilih yang masuk ke kurung.', passage='エース：夜 せんたくきを 使って、\n　　　　となりの 人に おこ（　）\n　　　　しまいました。'),
        soal('ungkapan', ['おせわに なります', 'おじゃましました', 'おかえりなさい'], ['おせわになる'], 'Menyapa tetangga baru: おせわに なります (mohon bantuannya).', ask='Ace baru pindah dan menyapa tetangganya.', passage='エース：となりの エースです。（　）。\nミコ：はい、よろしく。'),
        soal('obrolan', ['Mesin cuci', 'AC', 'Remote'], ['リモコン'], 'こわれて いるのは リモコン: yang rusak remote-nya, AC-nya baik.', ask='AC di kamar Mochi tidak menyala. Yang rusak apa?', audio=[('mochi', 'エアコンが つきません。'), ('ace', 'エアコンの ボタンを おして みましょう。あ、つきましたよ。'), ('mochi', 'じゃあ、こわれて いるのは リモコンですね。')]),
        soal('layanan', ['Hari ini', 'Besok', 'Lusa'], ['しゅうり'], 'きょうと あしたは いけません, jadi あさって.', ask='Ace menelepon tukang. Kapan tukangnya datang?', audio=[('ace', 'せんたくきの しゅうりを おねがいします。'), ('guide', 'すみません、きょうと あしたは いけません。'), ('guide', 'あさっての ごぜんは いかがですか。'), ('ace', 'はい、おねがいします。')]),
        soal('pengumuman', ['Lift', 'Air', 'Listrik'], ['てんけん'], 'エレベーターの てんけん: yang tidak bisa dipakai lift.', ask='Kamu dengar ini di gedung. Apa yang tidak bisa dipakai?', audio=[('guide', 'おしらせします。'), ('guide', 'これから エレベーターの てんけんを します。'), ('guide', 'かいだんを ごりようください。')]),
        soal('pesan', ['ベランダ', 'げんかん', 'だいどころ'], ['ベランダ'], 'ベランダの 物を 中に 入れて ください.', ask='Ada pesan dari pemilik rumah. Barang di mana yang dimasukkan?', passage='あした たいふうが 来ます。\nベランダの 物を 中に 入れて ください。\nまどと げんかんも 閉めて ください。'),
        soal('info', ['夜 使っては いけない', '朝 使っては いけない', 'だれも 使えない'], ['せんたくき'], '夜 十時から 朝 六時まで 使わないで: malam tidak boleh.', ask='Kamu lihat tulisan ini di dekat mesin cuci. Artinya apa?', passage='せんたくきは\n夜 十時から 朝 六時まで\n使わないで ください。'),
        soal('info', ['水', '電気', 'ドア'], ['だんすい'], 'だんすい artinya air mati.', ask='Kamu lihat pengumuman ini. Besok yang tidak bisa dipakai apa?', passage='あした だんすいです。\n一時から 三時までです。\nでんしレンジは 使えます。'),
    ],
    kucing='ace',
)
