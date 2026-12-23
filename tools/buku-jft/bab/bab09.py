from jftbuku import Bab, Hari, Kata, Teks, Ungkapan, soal

BAB = Bab(
    9, 'Makan di luar', 'Eating out', 'Di luar: pesan makanan, alergi, dan bayar',
    cando=[31, 32, 33, 34, 35, 38, 39, 40, 41, 42, 43, 44],
    bisa=['memesan dan meminta tambahan', 'bertanya isi makanan sebelum pesan', 'membaca papan dan mesin tiket di kedai'],
    paw=[6, 7, 8, 32],
    hari=[
        Hari('Memesan', [
            Kata('メニュー', 'daftar menu', 'menu', '{英語|えいご}の メニューは ありますか。', 'Ada menu bahasa Inggris?', 'Do you have an English menu?'),
            Kata('{注文|ちゅうもん}', 'pesanan', 'order', '{注文|ちゅうもん}しても いいですか。', 'Boleh pesan sekarang?', 'May I order?'),
            Kata('{定食|ていしょく}', 'paket nasi dan lauk', 'set meal', '{魚|さかな}の {定食|ていしょく}を ください。', 'Minta paket ikan.', 'I\'ll have the fish set meal.'),
        ], [
            ('【メニュー】を {見|み}て、{食|た}べたい {物|もの}を {選|えら}びます。', 'Saya lihat menu dan memilih makanan.'),
            ('ご【{注文|ちゅうもん}】は お{決|き}まりですか。', 'Sudah siap memesan?'),
        ]),
        Hari('Makan di mana', [
            Kata('{店内|てんない}', 'di dalam toko', 'inside the shop', '{店内|てんない}で {食|た}べます。', 'Saya makan di sini.', 'I will eat here.'),
            Kata('{持|も}ち{帰|かえ}り', 'dibawa pulang', 'takeaway', 'カレーを {二|ふた}つ、{持|も}ち{帰|かえ}りで お{願|ねが}いします。', 'Karinya dua, dibawa pulang.', 'Two curries to go, please.'),
            Kata('{食券|しょっけん}', 'tiket makan', 'meal ticket', '{先|さき}に {食券|しょっけん}を {買|か}って ください。', 'Beli tiket makannya dulu.', 'Please buy a meal ticket first.'),
        ], [
            ('{時間|じかん}が ないので、【{持|も}ち{帰|かえ}り】に します。', 'Tidak ada waktu, jadi dibawa pulang saja.'),
            ('この {機械|きかい}で 【{食券|しょっけん}】を {買|か}います。', 'Tiket makannya dibeli di mesin ini.'),
        ]),
        Hari('Alergi dan porsi', [
            Kata('アレルギー', 'alergi', 'allergy', 'たまごの アレルギーが あります。', 'Saya alergi telur.', 'I am allergic to eggs.'),
            Kata('{大盛|おおも}り', 'porsi besar', 'large serving', 'ご{飯|はん}を {大盛|おおも}りに して ください。', 'Nasinya porsi besar, ya.', 'A large serving of rice, please.'),
            Kata('おかわり', 'tambah lagi', 'another helping', 'お{茶|ちゃ}の おかわりは いかがですか。', 'Mau tambah teh?', 'Would you like more tea?'),
        ], [
            ('おなかが すいて いるので、【{大盛|おおも}り】を {食|た}べます。', 'Saya lapar, jadi makan porsi besar.'),
            ('ご{飯|はん}の 【おかわり】を お{願|ねが}いします。', 'Tolong tambah nasinya.'),
        ]),
        Hari('Papan kedai dan bayar', [
            Kata('{満席|まんせき}', 'penuh', 'full', '{今|いま} {満席|まんせき}です。{三十分|さんじゅっぷん} {待|ま}ちます。', 'Sekarang penuh. Tunggunya 30 menit.', 'We are full now. The wait is 30 minutes.'),
            Kata('{営業中|えいぎょうちゅう}', 'sedang buka', 'open for business', '{日曜日|にちようび}も {営業中|えいぎょうちゅう}です。', 'Hari Minggu juga buka.', 'We are open on Sundays too.'),
            Kata('お{会計|かいけい}', 'bayar, bon', 'the bill', 'お{会計|かいけい}を お{願|ねが}いします。', 'Minta bonnya.', 'The bill, please.'),
        ], [
            ('ドアに 「【{営業中|えいぎょうちゅう}】」と {書|か}いて あるので、{入|はい}れます。', 'Di pintu tertulis "buka", jadi bisa masuk.'),
            ('{食事|しょくじ}が {終|お}わったら、レジで 【お{会計|かいけい}】を します。', 'Selesai makan, bayarnya di kasir.'),
        ]),
    ],
    ungkapan=[
        Ungkapan('{二人|ふたり}です。', 'Dua orang.', 'Two people.', 'Jawaban waktu masuk dan ditanya {何名様|なんめいさま}ですか.'),
        Ungkapan('おすすめは {何|なん}ですか。', 'Yang disarankan apa?', 'What do you recommend?', 'Kalau bingung mau pesan apa.'),
        Ungkapan('{豚肉|ぶたにく}は {入|はい}って いますか。', 'Ada daging babinya?', 'Does it have pork in it?', 'Ganti kata pertamanya dengan bahan yang kamu hindari.'),
        Ungkapan('{別々|べつべつ}に お{願|ねが}いします。', 'Bayarnya masing-masing, ya.', 'Separately, please.', 'Waktu makan bersama tapi bayar sendiri-sendiri.'),
    ],
    dialog={
        'judul': 'Makan siang di kedai', 'konteks': 'Ace dan Mochi masuk ke kedai. Miko yang melayani.',
        'baris': [
            ('miko', 'いらっしゃいませ。{何名様|なんめいさま}ですか。', 'Selamat datang. Berapa orang?', 'Welcome. How many people?'),
            ('ace', '{二人|ふたり}です。おすすめは {何|なん}ですか。', 'Dua orang. Yang disarankan apa?', 'Two. What do you recommend?'),
            ('miko', '{魚|さかな}の {定食|ていしょく}です。ご{飯|はん}は おかわり できますよ。', 'Paket ikan. Nasinya bisa tambah, lho.', 'The fish set meal. You can have more rice.'),
            ('ace', 'じゃあ、それを {大盛|おおも}りで。モチさんは？', 'Kalau begitu itu, porsi besar. Mochi?', 'Then that, with a large rice. And you, Mochi?'),
            ('mochi', 'わたしは カレーに します。{豚肉|ぶたにく}は {入|はい}って いますか。', 'Aku kari. Ada daging babinya?', 'I\'ll have the curry. Does it have pork in it?'),
            ('miko', 'いいえ、{鶏肉|とりにく}です。ご{注文|ちゅうもん}は {以上|いじょう}ですね。', 'Tidak, ayam. Itu saja pesanannya, ya.', 'No, it\'s chicken. So that is your order.'),
        ],
        'tanya': [
            ('Ace memesan nasi porsi besar.', True, '{大盛|おおも}りで.'),
            ('Karinya berisi daging babi.', False, 'Isinya {鶏肉|とりにく}, daging ayam.'),
            ('Mochi memesan paket ikan.', False, 'Yang memesan paket ikan Ace. Mochi カレー.'),
        ],
    },
    teks=[
        Teks('papan', 'Papan di depan kedai.', '{食堂|しょくどう} ねこ', [
            ('{営業|えいぎょう}', '{十一時|じゅういちじ}から {九時|くじ}まで'),
            ('{休|やす}み', '{水曜日|すいようび}'),
            ('{持|も}ち{帰|かえ}り', '{午後|ごご} {五時|ごじ}から'),
            '{先|さき}に {食券|しょっけん}を お{買|か}いください。',
        ], [('Hari apa kedainya tutup?', 'Rabu ({水曜日|すいようび})'), ('Mulai pukul berapa bisa dibawa pulang?', 'Pukul 5 sore ({午後|ごご} {五時|ごじ})')],
            '{営業|えいぎょう} tanpa {中|ちゅう} artinya jam buka usaha.'),
        Teks('memo', 'Keterangan di menu.', 'アレルギーの ある {方|かた}へ', [
            'パンには {牛乳|ぎゅうにゅう}と たまごが {入|はい}って います。', 'カレーには たまごが {入|はい}って いません。', '{心配|しんぱい}な {時|とき}は、{店|みせ}の {人|ひと}に {聞|き}いて ください。',
        ], [('Kamu alergi telur. Mana yang aman?', 'Kari (カレー)'), ('Kalau ragu, sebaiknya bagaimana?', 'Tanya petugas ({店|みせ}の {人|ひと}に {聞|き}く)')]),
    ],
    giliran=('Tulis pesananmu: makan di sini atau dibawa pulang, apa yang dipesan, dan yang tidak bisa kamu makan.', '{店内|てんない}で {食|た}べます。{魚|さかな}の {定食|ていしょく}を {一|ひと}つ ください。{牛乳|ぎゅうにゅう}は だめです。', 'Makan di sini. Minta satu paket ikan. Susu tidak bisa.'),
    soal=[
        soal('konteks', ['アレルギー', 'メッセージ', 'レシート'], ['アレルギー'], 'Tidak bisa makan telur karena アレルギー (alergi).', text='たまごの（　）が あるので、食べられません。'),
        soal('baca', ['のみもの', 'たべもの', 'くだもの'], ['のみもの'], '飲み物 dibaca のみもの (minuman).', text='飲み物は 何に しますか。', mark='飲み物'),
        soal('kanjiPas', ['決まり', '終わり', '分かり'], ['きまる'], 'ごちゅうもんは お決まりですか: sudah ditentukan pesanannya?', text='ごちゅうもんは お（　）ですか。'),
        soal('pilih', ['に', 'が', 'へ', 'と'], ['します'], 'Memilih di menu memakai ～に します.', ask='Mochi memilih makanan. Pilih yang masuk ke kurung.', passage='エース：メニューを どうぞ。何を 食べますか。\nモチ：わたしは カレー（　）します。'),
        soal('pilih', ['入って', '入れて', '入り', '入る'], ['はいる'], '入って います artinya isinya ada itu.', ask='Ace bertanya soal isi makanan. Pilih yang masuk ke kurung.', passage='エース：この パンに 肉は（　）いますか。\nミコ：いいえ、やさいだけです。'),
        soal('ungkapan', ['三人です', '三つです', '三時です'], ['にん'], 'なんめいさま menanyakan jumlah orang, jadi 三人です.', ask='Kamu masuk ke restoran bersama dua teman.', passage='ミコ：なんめいさまですか。\nエース：（　）。てんないで 食べます。'),
        soal('obrolan', ['Kari', 'Ikan', 'Mi ramen'], ['まんせき'], 'ラーメンやは まんせき, jadi カレーに しましょう.', ask='Ace dan Mochi mencari makan. Mereka jadi makan apa?', audio=[('ace', 'ラーメンを たべませんか。'), ('mochi', 'あの みせは いま まんせきですよ。'), ('ace', 'じゃあ、となりの カレーに しましょう。'), ('mochi', 'いいですね。')]),
        soal('layanan', ['Dibawa pulang', 'Dimakan di toko', 'Diantar ke rumah'], ['もちかえり'], 'もちかえりで おねがいします: dibawa pulang.', ask='Mochi membeli kopi. Kopinya diapakan?', audio=[('guide', 'てんないで めしあがりますか。'), ('mochi', 'いいえ、もちかえりで おねがいします。'), ('guide', 'かしこまりました。')]),
        soal('pengumuman', ['Tiket makan', 'Struk', 'Kartu'], ['しょっけん'], 'さきに しょっけんを かって ください: beli tiket makan dulu.', ask='Kamu dengar ini di kantin. Apa yang dibeli lebih dulu?', audio=[('guide', 'いらっしゃいませ。'), ('guide', 'さきに しょっけんを かって ください。'), ('guide', 'おかいけいは いりません。せきに すわって おまちください。')]),
        soal('pesan', ['六時', '七時', '八時'], ['まんせき'], '六時は まんせき, jadi 七時に しました.', ask='Ada pesan dari Miko soal makan malam. Pukul berapa?', passage='今日の 店の ことです。\n六時は まんせきでした。\n七時に しました。\n店の 前で 会いましょう。'),
        soal('info', ['五百円', '六百円', '七百円'], ['ていしょく'], 'おおもり tambah 百円: 六百円 + 百円 = 七百円.', ask='Kamu pesan paket ikan dengan nasi porsi besar. Bayar berapa?', passage='肉の ていしょく　　八百円\n魚の ていしょく　　六百円\nごはん おおもり　　百円'),
        soal('info', ['日曜日', '月曜日', '土曜日'], ['えいぎょうちゅう'], '月曜日は 休みです.', ask='Kamu lihat papan ini di pintu kedai. Hari apa tutup?', passage='えいぎょうちゅう\n月曜日は 休みです。\n土曜日と 日曜日は 十時からです。'),
    ],
    kucing='ace',
)
