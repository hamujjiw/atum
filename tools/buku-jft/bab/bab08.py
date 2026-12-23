from jftbuku import Bab, Hari, Kata, Teks, Ungkapan, soal

BAB = Bab(
    8, 'Belanja', 'Shopping', 'Di luar: supermarket, toko baju, dan kasir',
    cando=[48, 49, 51, 54, 55, 57, 59, 60, 61, 67],
    bisa=['mencari barang dan bertanya ke petugas toko', 'membaca harga, diskon, dan tanggal', 'mencoba, menukar, dan membayar barang'],
    paw=[6, 16, 21, 61],
    hari=[
        Hari('Mencari barang', [
            Kata('{売|う}り{場|ば}', 'bagian penjualan', 'sales section', 'くつの {売|う}り{場|ば}は {三階|さんがい}です。', 'Bagian sepatu di lantai tiga.', 'The shoe section is on the third floor.'),
            Kata('{品切|しなぎ}れ', 'stok habis', 'sold out', '{赤|あか}い かばんは {品切|しなぎ}れです。', 'Tas yang merah stoknya habis.', 'The red bag is sold out.'),
            Kata('{割引|わりびき}', 'diskon', 'discount', '{今日|きょう}は {二割|にわり} {割引|わりびき}です。', 'Hari ini diskon 20 persen.', 'There is a 20 percent discount today.'),
        ], [
            ('すみません、{肉|にく}の 【{売|う}り{場|ば}】は どこですか。', 'Permisi, bagian daging di mana?'),
            ('{人気|にんき}の お{菓子|かし}は すぐ 【{品切|しなぎ}れ】に なります。', 'Camilan yang laris cepat habis.'),
        ]),
        Hari('Membaca harga', [
            Kata('{半額|はんがく}', 'setengah harga', 'half price', '{夜|よる} {八時|はちじ}から お{弁当|べんとう}が {半額|はんがく}です。', 'Mulai pukul 8 malam bekalnya setengah harga.', 'Boxed lunches are half price from 8 p.m.'),
            Kata('{税込|ぜいこ}み', 'termasuk pajak', 'tax included', '{税込|ぜいこ}みで {千百円|せんひゃくえん}です。', 'Termasuk pajak jadi 1.100 yen.', 'It is 1,100 yen including tax.'),
            Kata('レシート', 'struk', 'receipt', 'レシートを {見|み}て、{値段|ねだん}を {確|たし}かめます。', 'Saya cek harganya di struk.', 'I check the prices on the receipt.'),
        ], [
            ('{千円|せんえん}の シャツが 【{半額|はんがく}】で、{五百円|ごひゃくえん}に なりました。', 'Kemeja 1.000 yen setengah harga, jadi 500 yen.'),
            ('{買|か}い{物|もの}の {後|あと}で、【レシート】を もらいます。', 'Sesudah belanja saya menerima struk.'),
        ]),
        Hari('Mencoba dan menukar', [
            Kata('{試着|しちゃく}', 'mencoba baju', 'trying on', 'この ズボンを {試着|しちゃく}しても いいですか。', 'Boleh coba celana ini?', 'May I try on these trousers?'),
            Kata('{交換|こうかん}', 'menukar', 'exchange', '{大|おお}きい サイズに {交換|こうかん}して ください。', 'Tolong tukar dengan ukuran besar.', 'Please exchange it for a larger size.'),
            Kata('{返品|へんぴん}', 'mengembalikan barang', 'returning goods', 'レシートが あれば、{返品|へんぴん}できます。', 'Kalau ada struk, barang bisa dikembalikan.', 'You can return it if you have the receipt.'),
        ], [
            ('サイズが わからないので、【{試着|しちゃく}】したいです。', 'Saya tidak tahu ukurannya, jadi mau coba dulu.'),
            ('こわれて いたので、{新|あたら}しい {物|もの}と 【{交換|こうかん}】しました。', 'Karena rusak, saya tukar dengan yang baru.'),
        ]),
        Hari('Di kasir', [
            Kata('{支払|しはら}い', 'pembayaran', 'payment', 'お{支払|しはら}いは カードですか。', 'Pembayarannya pakai kartu?', 'Will you pay by card?'),
            Kata('{賞味期限|しょうみきげん}', 'baik dimakan sebelum', 'best-before date', '{賞味期限|しょうみきげん}は {明日|あした}までです。', 'Baik dimakan sampai besok.', 'It is best before tomorrow.'),
            Kata('レジ{袋|ぶくろ}', 'kantong belanja', 'shopping bag', 'レジ{袋|ぶくろ}は {一枚|いちまい} {五円|ごえん}です。', 'Kantong belanja 5 yen per lembar.', 'A shopping bag is 5 yen.'),
        ], [
            ('かばんが あるので、【レジ{袋|ぶくろ}】は いりません。', 'Saya bawa tas, jadi tidak perlu kantong.'),
            ('お{菓子|かし}の 【{賞味期限|しょうみきげん}】を {見|み}て、{買|か}います。', 'Saya lihat tanggalnya sebelum beli camilan.'),
        ]),
    ],
    ungkapan=[
        Ungkapan('タオルは どこに ありますか。', 'Handuk ada di mana?', 'Where are the towels?', 'Ganti kata pertamanya dengan barang yang kamu cari.'),
        Ungkapan('{試着|しちゃく}しても いいですか。', 'Boleh dicoba?', 'May I try it on?', 'Sambil menunjukkan bajunya ke petugas.'),
        Ungkapan('もう {少|すこ}し {小|ちい}さいのは ありますか。', 'Ada yang sedikit lebih kecil?', 'Do you have a slightly smaller one?', '{小|ちい}さい の artinya yang kecil.'),
        Ungkapan('カードで お{願|ねが}いします。', 'Pakai kartu, ya.', 'By card, please.', 'Jawaban waktu ditanya cara bayar.'),
    ],
    dialog={
        'judul': 'Beli jaket', 'konteks': 'Mochi belanja baju. Miko petugas tokonya.',
        'baris': [
            ('mochi', 'すみません、この シャツを {試着|しちゃく}しても いいですか。', 'Permisi, boleh coba kemeja ini?', 'Excuse me, may I try on this shirt?'),
            ('miko', 'はい、どうぞ。サイズは いかがですか。', 'Silakan. Ukurannya bagaimana?', 'Yes, go ahead. How is the size?'),
            ('mochi', '{少|すこ}し {大|おお}きいです。もう {少|すこ}し {小|ちい}さいのは ありますか。', 'Agak kebesaran. Ada yang sedikit lebih kecil?', 'It\'s a little big. Do you have a slightly smaller one?'),
            ('miko', '{白|しろ}は {品切|しなぎ}れですが、{青|あお}は あります。{今日|きょう}は {半額|はんがく}ですよ。', 'Yang putih habis, tapi yang biru ada. Hari ini setengah harga, lho.', 'White is sold out, but we have blue. It is half price today.'),
            ('mochi', 'じゃあ、{青|あお}を お{願|ねが}いします。{支払|しはら}いは カードで いいですか。', 'Kalau begitu yang biru. Bayarnya boleh pakai kartu?', 'Then the blue one, please. Can I pay by card?'),
            ('miko', 'はい。レジ{袋|ぶくろ}は {使|つか}いますか。', 'Boleh. Perlu kantong?', 'Yes. Do you need a bag?'),
        ],
        'tanya': [
            ('Kemeja pertama terlalu kecil untuk Mochi.', False, '{少|すこ}し {大|おお}きいです: agak kebesaran.'),
            ('Mochi membeli yang biru.', True, '{青|あお}を お{願|ねが}いします.'),
            ('Mochi membayar tunai.', False, 'Dia memakai カード, kartu.'),
        ],
    },
    teks=[
        Teks('formulir', 'Struk belanja Mochi.', 'レシート', [
            ('パン', '{百二十円|ひゃくにじゅうえん}'),
            ('お{弁当|べんとう}（{半額|はんがく}）', '{二百五十円|にひゃくごじゅうえん}'),
            ('お{茶|ちゃ}', '{百三十円|ひゃくさんじゅうえん}'),
            ('{税込|ぜいこ}み', '{五百円|ごひゃくえん}'),
            '{返品|へんぴん}は {一週間|いっしゅうかん}まで。レシートを お{持|も}ちください。',
        ], [('Harga bekal sebelum diskon berapa?', '500 yen (setengahnya {二百五十円|にひゃくごじゅうえん})'), ('Kalau mau mengembalikan barang, apa yang dibawa?', 'Struknya (レシート)')],
            '{税込|ぜいこ}み adalah jumlah yang kamu bayar. Di label toko sering ada harga sebelum pajak juga.'),
        Teks('papan', 'Kertas di pintu toko.', '{金曜日|きんようび}は {割引|わりびき}の {日|ひ}', [
            '{肉|にく}と {魚|さかな}：{二割|にわり} {割引|わりびき}', 'お{菓子|かし}：{二|ふた}つ {買|か}うと {半額|はんがく}', '{時間|じかん}：{午後|ごご} {三時|さんじ}から {六時|ろくじ}まで',
        ], [('Diskonnya hari apa dan mulai pukul berapa?', 'Jumat, mulai pukul 3 sore ({午後|ごご} {三時|さんじ})'), ('Supaya camilannya setengah harga, harus bagaimana?', 'Beli dua ({二|ふた}つ {買|か}う)')]),
    ],
    giliran=('Kamu membeli baju yang kekecilan. Tulis apa yang kamu katakan ke petugas toko.', '{昨日|きのう} この シャツを {買|か}いましたが、{小|ちい}さいです。{大|おお}きいのに {交換|こうかん}できますか。', 'Kemarin saya beli kemeja ini, tapi kekecilan. Bisa ditukar yang besar?'),
    soal=[
        soal('konteks', ['しちゃく', 'へんじ', 'ほうこく'], ['しちゃく'], 'Mencoba baju sebelum membeli itu しちゃく.', text='この スカートを（　）しても いいですか。'),
        soal('baca', ['うって', 'かって', 'とって'], ['かう'], '買って dibaca かって (membeli). うって artinya menjual.', text='新しい くつを 買って、ともだちに 見せました。', mark='買って'),
        soal('kanjiPas', ['高い', '長い', '重い'], ['たかい'], 'Harga mahal memakai 高い.', text='この かばんは（　）ですね。ぜいこみで 一万円ですよ。'),
        soal('pilih', ['小さいの', '小さいな', '小さくて', '小さいだ'], ['ちいさい'], '小さいの artinya yang kecil. の menggantikan bendanya.', ask='Mochi di toko baju. Pilih yang masuk ke kurung.', passage='モチ：もう すこし（　）は ありますか。\nミコ：はい、こちらです。'),
        soal('pilih', ['すぎます', 'たいです', 'ません', 'やすいです'], ['おおきすぎます'], '～すぎます artinya terlalu: terlalu besar.', ask='Ukurannya tidak pas. Pilih yang masuk ke kurung.', passage='ミコ：サイズは どうですか。\nエース：ちょっと 大き（　）。'),
        soal('ungkapan', ['いいえ、だいじょうぶです', 'はい、おかげさまで', 'おまちください'], ['だいじょうぶ'], 'Menolak kantong dengan sopan: いいえ、だいじょうぶです.', ask='Mochi di kasir dan membawa tas sendiri.', passage='ミコ：おしはらいは カードですね。\n　　　レジぶくろは 使いますか。\nモチ：（　）。'),
        soal('obrolan', ['Yang merah', 'Yang biru', 'Yang putih'], ['しなぎれ'], 'あかは しなぎれ, lalu あおに します: beli yang biru.', ask='Mochi dan Ace di toko. Mochi jadi beli yang mana?', audio=[('mochi', 'あかい かばんが ほしいです。'), ('ace', 'あかは しなぎれですよ。しろは どうですか。'), ('mochi', 'しろは ちょっと。じゃあ、あおに します。')]),
        soal('layanan', ['Lantai 1', 'Lantai 2', 'Lantai 4'], ['うりば'], 'くつの うりばは よんかい. にかい itu bagian tas.', ask='Mochi bertanya ke petugas. Sepatu ada di lantai berapa?', audio=[('mochi', 'すみません、くつの うりばは にかいですか。'), ('guide', 'いいえ、にかいは かばんの うりばです。'), ('guide', 'くつは よんかいです。')]),
        soal('pengumuman', ['Sayur', 'Ikan', 'Roti'], ['はんがく'], 'さかなが はんがく: ikannya setengah harga.', ask='Kamu dengar ini di supermarket. Apa yang setengah harga?', audio=[('guide', 'ごらいてん ありがとうございます。'), ('guide', 'いまから さかなが はんがくです。'), ('guide', 'ごぜんちゅうの パンも おいしいですよ。')]),
        soal('pesan', ['電話で 話す', '店に 行く', 'お金を 送る'], ['みせ'], 'お店に 来て ください: diminta datang ke toko.', ask='Ada pesan dari toko. Mochi harus apa?', passage='モチさま\n青い シャツが 入りました。\n土曜日までに お店に 来て ください。'),
        soal('info', ['十日', '十五日', '二十日'], ['しょうみきげん'], 'しょうみきげん 十五日: baik dimakan sampai tanggal 15.', ask='Kamu lihat label makanan. Baik dimakan sampai tanggal berapa?', passage='作った 日　　　　十日\nしょうみきげん　十五日\nれいぞうこに 入れて ください。'),
        soal('info', ['レシート', 'カード', 'かばん'], ['レシート'], 'レシートを 持って 来て ください: struknya harus dibawa.', ask='Bajumu kekecilan dan mau ditukar. Apa yang harus dibawa?', passage='こうかん、へんぴんは 七日までです。\nレシートを 持って 来て ください。\n使った 物は だめです。'),
    ],
    kucing='mochi',
)
