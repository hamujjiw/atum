from jftbuku import Bab, Hari, Kata, Teks, Ungkapan, soal

BAB = Bab(
    10, 'Pos, bank, dan toko serbaada', 'Post office, bank, and convenience store', 'Di luar: kirim barang, buka rekening, dan kirim uang',
    cando=[73, 74, 75, 76, 77, 78, 79],
    bisa=['mengirim surat dan paket', 'membuka rekening dan mengambil uang', 'membaca petunjuk di mesin bank'],
    paw=[5, 30, 58, 78],
    hari=[
        Hari('Kirim surat', [
            Kata('{封筒|ふうとう}', 'amplop', 'envelope', '{封筒|ふうとう}に {名前|なまえ}を {書|か}きます。', 'Saya tulis nama di amplop.', 'I write the name on the envelope.'),
            Kata('{速達|そくたつ}', 'kilat', 'express mail', '{速達|そくたつ}で {送|おく}ると、{明日|あした} {着|つ}きます。', 'Kalau dikirim kilat, besok sampai.', 'If you send it by express, it arrives tomorrow.'),
            Kata('{航空便|こうくうびん}', 'pos udara', 'airmail', 'インドネシアへ {航空便|こうくうびん}で {送|おく}ります。', 'Saya kirim ke Indonesia lewat pos udara.', 'I send it to Indonesia by airmail.'),
        ], [
            ('{急|いそ}ぎなので、【{速達|そくたつ}】で お{願|ねが}いします。', 'Ini mendesak, tolong kirim kilat.'),
            ('{手紙|てがみ}を 【{封筒|ふうとう}】に {入|い}れます。', 'Suratnya dimasukkan ke amplop.'),
        ]),
        Hari('Buka rekening', [
            Kata('{窓口|まどぐち}', 'loket', 'counter', '{三番|さんばん}の {窓口|まどぐち}へ どうぞ。', 'Silakan ke loket nomor 3.', 'Please go to counter 3.'),
            Kata('{口座|こうざ}', 'rekening', 'bank account', '{銀行|ぎんこう}で {口座|こうざ}を {作|つく}りました。', 'Saya buka rekening di bank.', 'I opened an account at the bank.'),
            Kata('{通帳|つうちょう}', 'buku tabungan', 'bankbook', '{通帳|つうちょう}を {見|み}ると、お{金|かね}が {入|はい}って いました。', 'Waktu saya lihat buku tabungan, uangnya sudah masuk.', 'When I looked at my bankbook, the money was in.'),
        ], [
            ('{給料|きゅうりょう}を もらう ために、【{口座|こうざ}】を {作|つく}ります。', 'Saya buka rekening untuk menerima gaji.'),
            ('{通帳|つうちょう}を なくしたので、【{窓口|まどぐち}】へ {行|い}きます。', 'Buku tabungan saya hilang, jadi saya ke loket.'),
        ]),
        Hari('Di mesin bank', [
            Kata('{引|ひ}き{出|だ}す', 'mengambil uang', 'to withdraw', '{一万円|いちまんえん} {引|ひ}き{出|だ}します。', 'Saya ambil uang 10.000 yen.', 'I withdraw 10,000 yen.'),
            Kata('{振|ふ}り{込|こ}む', 'mentransfer', 'to transfer', '{部屋|へや}の お{金|かね}を {振|ふ}り{込|こ}みます。', 'Saya transfer uang kamar.', 'I transfer the money for my room.'),
            Kata('{暗証番号|あんしょうばんごう}', 'nomor PIN', 'PIN', '{暗証番号|あんしょうばんごう}を {入|い}れて ください。', 'Masukkan nomor PIN.', 'Please enter your PIN.'),
        ], [
            ('【{暗証番号|あんしょうばんごう}】は だれにも {言|い}わないで ください。', 'Jangan beri tahu PIN ke siapa pun.'),
            ('{家族|かぞく}の {口座|こうざ}に お{金|かね}を 【{振|ふ}り{込|こ}む】つもりです。', 'Saya mau transfer uang ke rekening keluarga.'),
        ]),
        Hari('Biaya dan toko serbaada', [
            Kata('{手数料|てすうりょう}', 'biaya layanan', 'fee', '{夜|よる}は {手数料|てすうりょう}が かかります。', 'Malam hari ada biaya layanan.', 'There is a fee at night.'),
            Kata('{両替|りょうがえ}', 'tukar uang', 'money exchange', '{空港|くうこう}で お{金|かね}を {両替|りょうがえ}しました。', 'Saya tukar uang di bandara.', 'I exchanged money at the airport.'),
            Kata('コンビニ', 'toko serbaada', 'convenience store', 'コンビニから {荷物|にもつ}を {送|おく}れます。', 'Barang bisa dikirim dari toko serbaada.', 'You can send parcels from a convenience store.'),
        ], [
            ('【コンビニ】は {夜|よる}も {開|あ}いて いて、{便利|べんり}です。', 'Toko serbaada buka sampai malam, jadi praktis.'),
            ('{銀行|ぎんこう}の {窓口|まどぐち}で 【{両替|りょうがえ}】できますか。', 'Bisa tukar uang di loket bank?'),
        ]),
    ],
    ungkapan=[
        Ungkapan('これを {速達|そくたつ}で お{願|ねが}いします。', 'Tolong ini dikirim kilat.', 'Express mail for this, please.', 'Ganti {速達|そくたつ} dengan {航空便|こうくうびん} untuk ke luar negeri.'),
        Ungkapan('インドネシアまで いくらですか。', 'Sampai Indonesia berapa?', 'How much is it to Indonesia?', 'Tanya ongkos kirim sambil menunjukkan barangnya.'),
        Ungkapan('{何日|なんにち}ぐらい かかりますか。', 'Kira-kira berapa hari?', 'About how many days does it take?', 'Tanya lamanya sampai tujuan.'),
        Ungkapan('{口座|こうざ}を {作|つく}りたいんですが。', 'Saya mau buka rekening.', 'I would like to open an account.', 'Kalimat pertama di loket bank.'),
    ],
    dialog={
        'judul': 'Kirim ke Indonesia', 'konteks': 'Ace di kantor pos. Atum petugas loketnya.',
        'baris': [
            ('ace', 'すみません、この {荷物|にもつ}を インドネシアに {送|おく}りたいんですが。', 'Permisi, saya mau kirim barang ini ke Indonesia.', 'Excuse me, I would like to send this to Indonesia.'),
            ('atum', '{航空便|こうくうびん}ですね。{中|なか}は {何|なん}ですか。', 'Lewat pos udara, ya. Isinya apa?', 'By airmail, right? What is inside?'),
            ('ace', '{服|ふく}と お{菓子|かし}です。{何日|なんにち}ぐらい かかりますか。', 'Baju dan camilan. Kira-kira berapa hari?', 'Clothes and sweets. About how many days does it take?'),
            ('atum', '{一週間|いっしゅうかん}ぐらいです。{三千円|さんぜんえん}に なります。', 'Sekitar seminggu. Jadinya 3.000 yen.', 'About a week. That will be 3,000 yen.'),
            ('ace', 'お{金|かね}が {足|た}りません。{引|ひ}き{出|だ}して {来|き}ます。', 'Uangnya kurang. Saya ambil dulu.', 'I don\'t have enough. I will go and withdraw some.'),
            ('atum', '{隣|となり}の コンビニで できますよ。', 'Bisa di toko serbaada sebelah.', 'You can do that at the convenience store next door.'),
        ],
        'tanya': [
            ('Barangnya sampai besok.', False, '{一週間|いっしゅうかん}ぐらい, sekitar seminggu.'),
            ('Isinya baju dan camilan.', True, '{服|ふく}と お{菓子|かし}です.'),
            ('Ace mengambil uang di kantor pos.', False, 'Di toko serbaada sebelah ({隣|となり}の コンビニ).'),
        ],
    },
    teks=[
        Teks('papan', 'Tulisan di layar mesin bank.', 'いらっしゃいませ', [
            '{一|いち}、カードを {入|い}れて ください。', '{二|に}、{暗証番号|あんしょうばんごう}を {入|い}れて ください。', '{三|さん}、いくら {引|ひ}き{出|だ}しますか。', '{午後|ごご} {六時|ろくじ}からは {手数料|てすうりょう}が {百十円|ひゃくじゅうえん} かかります。',
        ], [('Sesudah memasukkan kartu, apa yang dimasukkan?', 'Nomor PIN ({暗証番号|あんしょうばんごう})'), ('Kapan ada biaya 110 yen?', 'Mulai pukul 6 sore ({午後|ごご} {六時|ろくじ}から)')],
            'Tombol di mesin: {引|ひ}き{出|だ}し untuk ambil uang, {振|ふ}り{込|こ}み untuk transfer.'),
        Teks('formulir', 'Kertas kiriman di kantor pos.', '{送|おく}り{状|じょう}', [
            ('お{届|とど}け{先|さき}', 'モチ'),
            ('{品物|しなもの}', '{本|ほん}と タオル'),
            ('{届|とど}く {日|ひ}', '{十五日|じゅうごにち} {午前|ごぜん}'),
            ('{送|おく}り{方|かた}', '{速達|そくたつ}'),
        ], [('Barangnya untuk siapa?', 'Mochi (お{届|とど}け{先|さき})'), ('Kapan sampainya?', 'Tanggal 15 pagi ({十五日|じゅうごにち} {午前|ごぜん})')]),
    ],
    giliran=('Tulis apa yang kamu katakan di kantor pos: kirim apa, ke mana, dan mau cepat atau biasa.', 'この {手紙|てがみ}を {東京|とうきょう}に {送|おく}りたいです。{速達|そくたつ}で お{願|ねが}いします。', 'Saya mau kirim surat ini ke Tokyo. Tolong kirim kilat.'),
    soal=[
        soal('konteks', ['ふうとう', 'かいだん', 'てぶくろ'], ['ふうとう'], 'Surat dimasukkan ke ふうとう (amplop).', text='てがみを（　）に 入れて、送ります。'),
        soal('baca', ['おくります', 'とおります', 'もどります'], ['おくる'], '送ります dibaca おくります (mengirim).', text='国の 母に 荷物を 送ります。', mark='送ります'),
        soal('kanjiPas', ['金', '日', '手'], ['おかね'], 'Yang diambil di bank adalah お金 (uang).', text='ぎんこうで お（　）を ひきだします。'),
        soal('pilih', ['んですが', 'のですか', 'でしょう', 'ましょう'], ['おくる'], '～たいんですが dipakai untuk membuka permintaan dengan halus.', ask='Ace di kantor pos. Pilih yang masuk ke kurung.', passage='エース：これを 送りたい（　）。\nアトム：はい。どこまでですか。'),
        soal('pilih', ['しか', 'だけ', 'まで', 'でも'], ['しか'], 'しか berpasangan dengan ～ません: hanya punya 500 yen.', ask='Uang Mochi kurang. Pilih yang masuk ke kurung.', passage='モチ：五百円（　）ありません。\n　　　ぎんこうに 行って 来ます。'),
        soal('ungkapan', ['五日ぐらいです', '千円ぐらいです', '三つぐらいです'], ['くらい'], 'なんにち menanyakan lamanya hari.', ask='Ace mengirim barang ke luar negeri.', passage='エース：こうくうびんは 何日ぐらい かかりますか。\nアトム：（　）。'),
        soal('obrolan', ['Kantor pos', 'Bank', 'Toko serbaada'], ['コンビニ'], 'ゆうびんきょくは もう しまりました, jadi コンビニで おくりましょう.', ask='Ace dan Miko mau kirim barang. Mereka pergi ke mana?', audio=[('ace', 'にもつを おくりたいです。ゆうびんきょくは あいて いますか。'), ('miko', 'もう しまりました。でも、コンビニでも おくれますよ。'), ('ace', 'じゃあ、コンビニに いきましょう。')]),
        soal('layanan', ['Loket 1', 'Loket 3', 'Loket 5'], ['まどぐち'], 'こうざは ごばんの まどぐち: rekening di loket 5.', ask='Mochi di bank mau buka rekening. Ke loket berapa?', audio=[('mochi', 'すみません、こうざを つくりたいんですが。'), ('guide', 'こうざと つうちょうは ごばんの まどぐちです。'), ('guide', 'さんばんは りょうがえの まどぐちです。')]),
        soal('pengumuman', ['Tutup lebih cepat', 'Tidak bisa dipakai', 'Tidak ada biaya'], ['てすうりょう'], 'てすうりょうは かかりません: hari ini tidak ada biaya.', ask='Kamu dengar ini di bank. Hari ini mesinnya bagaimana?', audio=[('guide', 'ごりよう ありがとうございます。'), ('guide', 'きょうは てすうりょうが かかりません。'), ('guide', 'カードを わすれないで ください。')]),
        soal('pesan', ['お金を ふりこむ', '荷物を 送る', '店に 行く'], ['ふりこむ'], '金曜日までに ふりこんで ください: diminta transfer.', ask='Ada pesan dari pemilik kamar. Ace harus apa?', passage='エースさん\n部屋の お金を 金曜日までに\nふりこんで ください。\nよろしく おねがいします。'),
        soal('info', ['百円', '二百円', '三百円'], ['そくたつ'], 'そくたつで 送る 時は 三百円.', ask='Kamu mau kirim surat dengan cara tercepat. Tambah berapa?', passage='てがみ　　百円\nそくたつは 三百円 高く なります。\n日曜日は 二百円 高く なります。'),
        soal('info', ['八時半', '九時半', '十時半'], ['ぎんこう'], 'まどぐち 九時半から: loketnya mulai 9.30.', ask='Kamu perlu bicara di loket bank. Bukanya pukul berapa?', passage='ぎんこうの 時間\nまどぐち　九時半から\nカード　　八時半から'),
    ],
    kucing='ace',
)
