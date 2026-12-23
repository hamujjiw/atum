from jftbuku import Bab, Hari, Kata, Teks, Ungkapan, soal

BAB = Bab(
    3, 'Instruksi dan barang', 'Instructions and stock', 'Kerja: menyiapkan barang, menghitung, dan minta bantuan',
    cando=[313, 314, 315, 316, 317, 318, 343, 344, 347, 348, 370, 371],
    bisa=['mengikuti instruksi soal barang', 'bilang jumlahnya kurang atau pas', 'mencocokkan barang dengan daftar'],
    paw=[4, 30, 54, 58],
    hari=[
        Hari('Di gudang', [
            Kata('{倉庫|そうこ}', 'gudang', 'warehouse', '{倉庫|そうこ}に {箱|はこ}が たくさん あります。', 'Di gudang ada banyak kotak.', 'There are many boxes in the warehouse.'),
            Kata('{棚|たな}', 'rak', 'shelf', '{上|うえ}の {棚|たな}に {置|お}いて ください。', 'Taruh di rak atas.', 'Please put it on the top shelf.'),
            Kata('{台車|だいしゃ}', 'troli barang', 'cart', '{先輩|せんぱい}と {台車|だいしゃ}で {荷物|にもつ}を {運|はこ}びます。', 'Saya membawa barang dengan troli bersama senior.', 'My senior and I carry the goods on a cart.'),
        ], [
            ('この {箱|はこ}は {重|おも}いので、【{台車|だいしゃ}】を {使|つか}いましょう。', 'Kotak ini berat, ayo pakai troli.'),
            ('コップは {下|した}の 【{棚|たな}】に あります。', 'Gelasnya ada di rak bawah.'),
        ]),
        Hari('Mengecek barang', [
            Kata('{伝票|でんぴょう}', 'slip barang', 'slip', '{伝票|でんぴょう}を {見|み}て、{荷物|にもつ}を {確|たし}かめます。', 'Saya cek barang sambil lihat slipnya.', 'I check the goods against the slip.'),
            Kata('{番号|ばんごう}', 'nomor', 'number', '{箱|はこ}の {番号|ばんごう}を {読|よ}んで ください。', 'Tolong bacakan nomor kotaknya.', 'Please read the number on the box.'),
            Kata('{数|かぞ}える', 'menghitung', 'to count', '{箱|はこ}が いくつ あるか {数|かぞ}えます。', 'Saya hitung ada berapa kotak.', 'I count how many boxes there are.'),
        ], [
            ('【{伝票|でんぴょう}】の {番号|ばんごう}と {箱|はこ}の {番号|ばんごう}が {同|おな}じです。', 'Nomor di slip dan nomor di kotak sama.'),
            ('{棚|たな}の コップを 【{数|かぞ}える】と、{三十|さんじゅう} ありました。', 'Waktu saya hitung gelas di rak, ada 30.'),
        ]),
        Hari('Merakit dan menumpuk', [
            Kata('{部品|ぶひん}', 'komponen', 'part', '{小|ちい}さい {部品|ぶひん}を なくさないで ください。', 'Jangan sampai komponen kecilnya hilang.', 'Please don\'t lose the small parts.'),
            Kata('{組|く}み{立|た}てる', 'merakit', 'to assemble', '{机|つくえ}を {組|く}み{立|た}てて います。', 'Saya sedang merakit meja.', 'I am assembling a desk.'),
            Kata('{積|つ}む', 'menumpuk', 'to stack', '{箱|はこ}は {三|みっ}つまで {積|つ}んでも いいです。', 'Kotak boleh ditumpuk sampai tiga.', 'You may stack up to three boxes.'),
        ], [
            ('{箱|はこ}の {中|なか}に いすの 【{部品|ぶひん}】が {入|はい}って います。', 'Di dalam kotak ada komponen kursi.'),
            ('{台車|だいしゃ}に {箱|はこ}を 【{積|つ}む】とき、{手伝|てつだ}って ください。', 'Tolong bantu waktu menumpuk kotak di troli.'),
        ]),
        Hari('Kurang dan diganti', [
            Kata('{足|た}りる', 'cukup', 'to be enough', '{部品|ぶひん}が {一|ひと}つ {足|た}りません。', 'Komponennya kurang satu.', 'One part is missing.'),
            Kata('{取|と}り{替|か}える', 'mengganti', 'to replace', '{古|ふる}い {部品|ぶひん}を {取|と}り{替|か}えます。', 'Saya ganti komponen yang lama.', 'I replace the old part.'),
            Kata('コピー', 'fotokopi', 'copy', 'この {伝票|でんぴょう}を {二枚|にまい} コピーして ください。', 'Tolong fotokopi slip ini dua lembar.', 'Please make two copies of this slip.'),
        ], [
            ('{会議|かいぎ}の {紙|かみ}を {十枚|じゅうまい} 【コピー】しました。', 'Saya fotokopi kertas rapat 10 lembar.'),
            ('こわれた {棚|たな}を 【{取|と}り{替|か}える】つもりです。', 'Rak yang rusak rencananya mau diganti.'),
        ]),
    ],
    ungkapan=[
        Ungkapan('{手伝|てつだ}って いただけませんか。', 'Boleh minta tolong dibantu?', 'Could you help me, please?', 'Waktu mengangkat barang berat atau kerja sendirian.'),
        Ungkapan('どこに {置|お}けば いいですか。', 'Sebaiknya ditaruh di mana?', 'Where should I put this?', 'Pola {置|お}けば いいですか dipakai untuk minta petunjuk.'),
        Ungkapan('{三|みっ}つで いいですね。', 'Tiga, ya?', 'Three is right, isn\'t it?', 'Mengulang jumlah supaya tidak salah.'),
        Ungkapan('{今|いま} {終|お}わりました。', 'Baru saja selesai.', 'I have just finished.', 'Lapor ke atasan setelah tugasmu selesai.'),
    ],
    dialog={
        'judul': 'Kurang dua', 'konteks': 'Miko dan Ace mengecek barang yang baru datang di gudang.',
        'baris': [
            ('miko', 'エースさん、{倉庫|そうこ}の {箱|はこ}を {数|かぞ}えて ください。', 'Ace, tolong hitung kotak di gudang.', 'Ace, please count the boxes in the warehouse.'),
            ('ace', 'はい。{十八|じゅうはち} あります。', 'Baik. Ada 18.', 'OK. There are 18.'),
            ('miko', '{伝票|でんぴょう}は {二十|にじゅう}ですね。{二|ふた}つ {足|た}りません。', 'Di slip 20, ya. Kurang dua.', 'The slip says 20. Two are missing.'),
            ('ace', 'あ、{台車|だいしゃ}の {上|うえ}に {二|ふた}つ あります。どこに {置|お}けば いいですか。', 'Ah, di atas troli ada dua. Ditaruh di mana?', 'Oh, there are two on the cart. Where should I put them?'),
            ('miko', '{下|した}の {棚|たな}に お{願|ねが}いします。{重|おも}いから、{積|つ}まないで くださいね。', 'Tolong di rak bawah. Berat, jadi jangan ditumpuk, ya.', 'On the bottom shelf, please. They are heavy, so don\'t stack them.'),
            ('ace', 'わかりました。', 'Baik.', 'Got it.'),
        ],
        'tanya': [
            ('Di slip tertulis 18 kotak.', False, '{伝票|でんぴょう}は {二十|にじゅう}, yaitu 20.'),
            ('Dua kotak ada di atas troli.', True, '{台車|だいしゃ}の {上|うえ}に {二|ふた}つ あります.'),
            ('Kotaknya boleh ditumpuk.', False, '{積|つ}まないで ください: jangan ditumpuk.'),
        ],
    },
    teks=[
        Teks('formulir', 'Slip barang yang datang pagi ini.', '{伝票|でんぴょう}', [
            ('{番号|ばんごう}', '{品物|しなもの}', '{数|かず}'),
            ('{一|いち}', 'タオル', '{三十枚|さんじゅうまい}'),
            ('{二|に}', 'コップ', '{二十四|にじゅうよん}'),
            ('{三|さん}', 'いすの {部品|ぶひん}', '{十二|じゅうに}'),
            '{数|かず}が {足|た}りない {時|とき}は、{事務所|じむしょ}へ。',
        ], [('Barang nomor 2 apa, dan ada berapa?', 'Gelas (コップ), 24 buah'), ('Kalau jumlahnya kurang, harus ke mana?', 'Ke kantor ({事務所|じむしょ})')],
            '{数|かず} artinya jumlah. Kata kerjanya {数|かぞ}える, menghitung.'),
        Teks('memo', 'Catatan dari senior di atas meja.', '{今日|きょう}の {仕事|しごと}', [
            '{一|いち}、いすを {五|いつ}つ {組|く}み{立|た}てる。', '{二|に}、{古|ふる}い ポスターを {取|と}り{替|か}える。', '{三|さん}、この {紙|かみ}を {四時|よじ}までに {五十枚|ごじゅうまい} コピーする。',
        ], [('Berapa kursi yang dirakit?', 'Lima ({五|いつ}つ)'), ('Fotokopinya berapa lembar, dan paling lambat pukul berapa?', '50 lembar, sebelum pukul 4 ({四時|よじ}までに)')]),
    ],
    giliran=('Tulis catatan ke senior: kamu sudah menghitung barang, dan ada yang kurang.', '{倉庫|そうこ}の {箱|はこ}を {数|かぞ}えました。タオルが {三枚|さんまい} {足|た}りません。', 'Saya sudah menghitung kotak di gudang. Handuknya kurang tiga.'),
    soal=[
        soal('konteks', ['たな', 'かず', 'せき'], ['たな'], 'おく artinya menaruh, jadi tempatnya たな (rak). かず artinya jumlah.', text='コップを 上の（　）に 置いて ください。'),
        soal('baca', ['しなもの', 'ひんもの', 'しなぶつ'], ['しなもの'], '品物 dibaca しなもの, artinya barang.', text='新しい 品物が 来ました。', mark='品物'),
        soal('kanjiPas', ['重い', '高い', '長い'], ['おもい'], 'Karena pakai troli （だいしゃ）, barangnya 重い (berat).', text='この 荷物は（　）から、だいしゃで はこびます。'),
        soal('pilih', ['おけば', 'おくと', 'おいて', 'おいても'], ['おく'], '～ば いいですか dipakai untuk minta petunjuk: sebaiknya ditaruh di mana.', ask='Ace membawa kotak ke gudang. Pilih yang masuk ke kurung.', passage='エース：この はこは どこに（　）いいですか。\nミコ：下の たなに おねがいします。'),
        soal('pilih', ['つまないで', 'つまなくて', 'つまずに', 'つまない'], ['つむ'], '～ないで ください artinya tolong jangan.', ask='Miko mengingatkan Ace. Pilih yang masuk ke kurung.', passage='ミコ：重いから、はこを（　）ください。\nエース：はい、気を つけます。'),
        soal('ungkapan', ['てつだって いただけませんか', 'ごえんりょなく どうぞ', 'おせわに なりました'], ['てつだう'], 'Ace perlu bantuan, jadi てつだって いただけませんか (boleh minta tolong).', ask='Kotaknya berat. Ace minta bantuan.', passage='エース：すみません、（　）。\nミコ：ええ、いいですよ。'),
        soal('obrolan', ['10 lembar', '15 lembar', '20 lembar'], ['コピー'], 'Awalnya 10, lalu Miko menambah: じゅうごまい.', ask='Miko minta tolong ke Ace. Berapa lembar yang difotokopi?', audio=[('miko', 'エースさん、これを じゅうまい コピーして ください。'), ('ace', 'じゅうまいですね。'), ('miko', 'あ、すみません。たりないので、じゅうごまい おねがいします。')]),
        soal('layanan', ['Merakit rak', 'Menghitung kotak', 'Membawa barang'], ['くみたてる'], 'たなを くみたてて ください: merakit rak dulu. Menghitung dilakukan sesudahnya.', ask='Ace bertanya ke senior. Apa yang dikerjakan lebih dulu?', audio=[('ace', 'つぎは なにを しましょうか。'), ('mochi', 'まず、あたらしい たなを くみたてて ください。'), ('mochi', 'そのあとで、はこを かぞえて ください。')]),
        soal('pengumuman', ['Di gudang', 'Di kantor', 'Di kantin'], ['でんぴょう'], 'でんぴょうは じむしょに だして ください: slipnya diserahkan di kantor.', ask='Kamu dengar ini di tempat kerja. Slipnya diserahkan di mana?', audio=[('guide', 'ごごに にもつが とどきます。'), ('guide', 'そうこで かずを かぞえて ください。'), ('guide', 'でんぴょうは じむしょの たんとうに だして ください。')]),
        soal('pesan', ['コピーする', '電話を する', 'お茶を 出す'], ['コピー'], '三十まい コピーして ください: minta difotokopi 30 lembar.', ask='Ada catatan buat Ace. Ace harus apa?', passage='エースさんへ\nこれを 三十まい コピーして ください。\n三時の かいぎで 使います。\nミコ'),
        soal('info', ['二つ', '三つ', '四つ'], ['つむ'], '二つまで artinya paling banyak dua. 三つは あぶない: tiga berbahaya.', ask='Kamu lihat tulisan ini di gudang. Kotaknya boleh ditumpuk sampai berapa?', passage='この はこは、二つまで つんでも いいです。\n三つは あぶないです。'),
        soal('info', ['タオル', 'コップ', 'さら'], ['たりる'], 'コップ di daftar 24, yang datang 20, jadi kurang.', ask='Kamu cek barang yang datang. Yang kurang yang mana?', passage='タオル　三十まい　→　三十まい\nコップ　二十四　→　二十\nさら　　十まい　　→　十まい'),
    ],
    kucing='ace',
)
