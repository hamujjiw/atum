from jftbuku import Bab, Hari, Kata, Teks, Ungkapan, soal

BAB = Bab(
    15, 'Jalan-jalan dan acara', 'Outings and events', 'Di luar: tempat wisata, pertandingan, salon, dan penatu',
    cando=[88, 89, 92, 94, 98, 99, 100, 106, 111, 112, 113],
    bisa=['bertanya di pusat informasi wisata', 'membaca harga dan syarat acara', 'bilang mau dipotong seperti apa'],
    paw=[25, 37, 41, 56],
    hari=[
        Hari('Tempat wisata', [
            Kata('{観光|かんこう}', 'wisata', 'sightseeing', '{京都|きょうと}で {観光|かんこう}を します。', 'Saya wisata di Kyoto.', 'I go sightseeing in Kyoto.'),
            Kata('{名所|めいしょ}', 'tempat terkenal', 'famous spot', 'ここは さくらの {名所|めいしょ}です。', 'Ini tempat terkenal untuk melihat sakura.', 'This is a famous spot for cherry blossoms.'),
            Kata('{名物|めいぶつ}', 'makanan khas', 'local speciality', '{大阪|おおさか}の {名物|めいぶつ}を {食|た}べました。', 'Saya makan makanan khas Osaka.', 'I ate the local speciality of Osaka.'),
        ], [
            ('この {町|まち}の 【{名物|めいぶつ}】は {何|なん}ですか。', 'Makanan khas kota ini apa?'),
            ('{駅|えき}の {前|まえ}に 【{観光|かんこう}】{案内所|あんないじょ}が あります。', 'Di depan stasiun ada pusat informasi wisata.'),
        ]),
        Hari('Tiket dan aturan', [
            Kata('{入場|にゅうじょう}', 'masuk ke acara', 'admission', '{入場|にゅうじょう}は {四時|よじ}までです。', 'Masuknya sampai pukul 4.', 'Admission is until 4.'),
            Kata('{飲食|いんしょく}', 'makan dan minum', 'eating and drinking', '{中|なか}で {飲食|いんしょく}は できません。', 'Di dalam tidak boleh makan dan minum.', 'You can\'t eat or drink inside.'),
            Kata('{定員|ていいん}', 'batas peserta', 'capacity', '{定員|ていいん}は {二十人|にじゅうにん}です。', 'Pesertanya dibatasi 20 orang.', 'It is limited to 20 people.'),
        ], [
            ('{子|こ}どもの 【{入場|にゅうじょう}】は {無料|むりょう}です。', 'Anak-anak masuk gratis.'),
            ('もう 【{定員|ていいん}】に なったので、{申|もう}し{込|こ}めません。', 'Pesertanya sudah penuh, jadi tidak bisa daftar.'),
        ]),
        Hari('Pertandingan', [
            Kata('{試合|しあい}', 'pertandingan', 'match', '{明日|あした} サッカーの {試合|しあい}が あります。', 'Besok ada pertandingan sepak bola.', 'There is a football match tomorrow.'),
            Kata('{応援|おうえん}', 'dukungan', 'cheering', 'みんなで エースさんを {応援|おうえん}します。', 'Kami semua mendukung Ace.', 'We all cheer for Ace.'),
            Kata('{勝|か}つ', 'menang', 'to win', '{白|しろ}い チームが {勝|か}ちました。', 'Tim putih menang.', 'The white team won.'),
        ], [
            ('{野球|やきゅう}の 【{試合|しあい}】の {応援|おうえん}に {行|い}きました。', 'Saya pergi mendukung di pertandingan bisbol.'),
            ('{練習|れんしゅう}すれば、{次|つぎ}は 【{勝|か}つ】でしょう。', 'Kalau latihan, berikutnya pasti menang.'),
        ]),
        Hari('Salon dan penatu', [
            Kata('{美容院|びよういん}', 'salon rambut', 'hair salon', '{美容院|びよういん}で かみを {切|き}ります。', 'Saya potong rambut di salon.', 'I get my hair cut at a salon.'),
            Kata('クリーニング', 'penatu', 'dry cleaning', 'クリーニングの {店|みせ}は {美容院|びよういん}の {隣|となり}です。', 'Penatunya di sebelah salon.', 'The dry cleaner is next to the hair salon.'),
            Kata('{参加費|さんかひ}', 'biaya ikut', 'participation fee', '{参加費|さんかひ}は {五百円|ごひゃくえん}です。', 'Biaya ikutnya 500 yen.', 'The participation fee is 500 yen.'),
        ], [
            ('【{参加費|さんかひ}】は {受付|うけつけ}で {払|はら}って ください。', 'Biaya ikutnya dibayar di resepsionis.'),
            ('かみが {長|なが}く なったので、【{美容院|びよういん}】に {行|い}きます。', 'Rambut saya sudah panjang, jadi ke salon.'),
        ]),
    ],
    ungkapan=[
        Ungkapan('{大人|おとな} {二枚|にまい}、お{願|ねが}いします。', 'Tiket dewasa dua.', 'Two adults, please.', 'Di loket tiket. Untuk anak: {子|こ}ども.'),
        Ungkapan('{少|すこ}しだけ {切|き}って ください。', 'Tolong potong sedikit saja.', 'Just a little trim, please.', 'Di salon, sambil menunjukkan panjangnya.'),
        Ungkapan('いつ できますか。', 'Kapan jadinya?', 'When will it be ready?', 'Di penatu atau waktu memperbaiki barang.'),
        Ungkapan('{写真|しゃしん}を {撮|と}って いただけませんか。', 'Boleh minta tolong fotokan?', 'Could you take a photo for us?', 'Ke orang yang lewat di tempat wisata.'),
    ],
    dialog={
        'judul': 'Di pusat informasi', 'konteks': 'Ace dan Mochi bertanya ke Atum, petugas informasi wisata.',
        'baris': [
            ('ace', 'すみません、{一日|いちにち} {観光|かんこう}したいんですが。', 'Permisi, kami mau wisata seharian.', 'Excuse me, we would like to go sightseeing for a day.'),
            ('atum', '{何|なに}が {好|す}きですか。{山|やま}ですか、{海|うみ}ですか。', 'Sukanya apa? Gunung atau laut?', 'What do you like? The mountains or the sea?'),
            ('mochi', '{海|うみ}が いいです。{名物|めいぶつ}も {食|た}べて みたいです。', 'Laut saja. Mau coba makanan khasnya juga.', 'The sea. I would like to try the local food too.'),
            ('atum', 'じゃあ、この {島|しま}が おすすめです。{名所|めいしょ}も {多|おお}くて、{魚|さかな}も おいしいですよ。', 'Kalau begitu, pulau ini. Tempat terkenalnya banyak, ikannya juga enak.', 'Then I recommend this island. It has many famous spots, and the fish is good.'),
            ('ace', 'お{金|かね}は いくら かかりますか。', 'Biayanya berapa?', 'How much does it cost?'),
            ('atum', '{入場|にゅうじょう}は {無料|むりょう}です。でも、{船|ふね}は {千円|せんえん}です。', 'Masuknya gratis. Tapi kapalnya 1.000 yen.', 'Admission is free. But the boat is 1,000 yen.'),
        ],
        'tanya': [
            ('Mochi ingin ke gunung.', False, '{海|うみ}が いいです: laut.'),
            ('Ikan di pulau itu enak.', True, '{魚|さかな}も おいしいですよ.'),
            ('Semuanya gratis.', False, 'Kapalnya 1.000 yen ({千円|せんえん}).'),
        ],
    },
    teks=[
        Teks('papan', 'Poster di balai warga.', '{料理|りょうり}{教室|きょうしつ}', [
            ('{日|ひ}', '{六月|ろくがつ} {八日|ようか}（{土|ど}）'),
            ('{時間|じかん}', '{十時|じゅうじ}から {一時|いちじ}'),
            ('{定員|ていいん}', '{十五人|じゅうごにん}'),
            ('{参加費|さんかひ}', '{八百円|はっぴゃくえん}'),
            '{申|もう}し{込|こ}みは {六月|ろくがつ} {一日|ついたち}までに お{電話|でんわ}で。',
        ], [('Paling banyak berapa orang yang bisa ikut?', '15 orang ({十五人|じゅうごにん})'), ('Bagaimana cara daftarnya, dan sampai kapan?', 'Lewat telepon, sampai 1 Juni ({六月|ろくがつ} {一日|ついたち})')],
            '{土|ど} di dalam kurung adalah singkatan dari {土曜日|どようび}.'),
        Teks('formulir', 'Bon dari penatu.', 'クリーニング', [
            ('セーター', '{一枚|いちまい}', '{六百円|ろっぴゃくえん}'),
            ('ズボン', '{二枚|にまい}', '{八百円|はっぴゃくえん}'),
            '{木曜日|もくようび}の {午後|ごご}に できます。', 'この {紙|かみ}を お{持|も}ちください。',
        ], [('Kapan bisa diambil?', 'Kamis sore ({木曜日|もくようび}の {午後|ごご})'), ('Waktu mengambil, bawa apa?', 'Bon ini (この {紙|かみ})')]),
    ],
    giliran=('Ceritakan satu tempat terkenal di kotamu untuk teman Jepangmu.', 'バンドンは {山|やま}が きれいな {町|まち}です。{名物|めいぶつ}は {甘|あま}い お{菓子|かし}です。ぜひ {来|き}て ください。', 'Bandung kota dengan gunung yang indah. Makanan khasnya camilan manis. Datang, ya.'),
    soal=[
        soal('konteks', ['かちました', 'ころびました', 'ふえました'], ['かつ'], 'かちました artinya menang. ころびました artinya jatuh.', text='きのうの しあいは、青い チームが（　）。'),
        soal('baca', ['うみ', 'やま', 'しま'], ['うみ'], '海 dibaca うみ (laut).', text='夏は 海で しゃしんを とりたいです。', mark='海'),
        soal('kanjiPas', ['有名', '元気', '安心'], ['ゆうめい'], 'めいしょ adalah tempat yang 有名 (terkenal).', text='ここは さくらで（　）な めいしょです。'),
        soal('pilih', ['こと', 'もの', 'とき', 'ほう'], ['こと'], '～た ことが あります artinya pernah.', ask='Miko dan Ace bicara soal wisata. Pilih yang masuk ke kurung.', passage='ミコ：きょうとに 行った（　）が ありますか。\nエース：いいえ、まだです。'),
        soal('pilih', ['みたい', 'おきたい', 'いたい', 'ありたい'], ['たべる'], '～て みたい artinya ingin mencoba.', ask='Mochi di tempat wisata. Pilih yang masuk ke kurung.', passage='モチ：この 町の めいぶつを\n　　　食べて（　）です。\nアトム：駅の 前の 店が いいですよ。'),
        soal('ungkapan', ['すこしだけ 切って ください', 'すこしだけ 待って ください', 'すこしだけ 食べて ください'], ['きる'], 'Di salon, minta rambut dipotong sedikit: 切って ください.', ask='Mochi di salon rambut.', passage='ミコ：今日は どう しますか。\nモチ：（　）。'),
        soal('obrolan', ['Menonton pertandingan', 'Belanja', 'Ke laut'], ['しあい'], 'しあいを みに いきましょう: menonton pertandingan.', ask='Ace dan Miko bicara soal hari Minggu. Mereka mau apa?', audio=[('ace', 'にちようび、うみに いきませんか。'), ('miko', 'にちようびは あめですよ。サッカーの しあいを みに いきましょう。'), ('ace', 'いいですね。いっしょに おうえんしましょう。')]),
        soal('layanan', ['Hari Selasa', 'Hari Rabu', 'Hari Jumat'], ['クリーニング'], 'すいようびの ごごに できます: jadi hari Rabu.', ask='Mochi membawa sweter ke penatu. Kapan jadinya?', audio=[('mochi', 'この セーターを クリーニングに おねがいします。いつ できますか。'), ('guide', 'すいようびの ごごに できます。'), ('guide', 'きんようびは おやすみです。')]),
        soal('pengumuman', ['Makan dan minum', 'Mengambil foto', 'Memakai topi'], ['いんしょく'], 'いんしょくは できません. しゃしんは とっても いいです.', ask='Kamu dengar ini di museum. Apa yang tidak boleh?', audio=[('guide', 'ごらいかん ありがとうございます。'), ('guide', 'なかで いんしょくは できません。'), ('guide', 'しゃしんは とっても いいです。')]),
        soal('pesan', ['お金と タオル', 'お金と かさ', 'タオルと かさ'], ['さんかひ'], 'さんかひ 五百円と タオルを: uang dan handuk.', ask='Ada pesan soal acara besok. Apa yang dibawa?', passage='あしたの 朝 九時に しゅうごうです。\nさんかひ 五百円と タオルを\n持って 来て ください。\n雨の 時は 休みです。'),
        soal('info', ['五百円', '千円', '千五百円'], ['にゅうじょう'], 'おとな 五百円, dua orang: 千円.', ask='Kamu dan temanmu sama-sama dewasa. Berdua bayar berapa?', passage='にゅうじょう\nおとな　五百円\n子ども　お金は いりません\n中で いんしょくは できません。'),
        soal('info', ['二十人', '三十人', '四十人'], ['ていいん'], 'ていいん 三十人: paling banyak 30 orang.', ask='Kamu mau ikut jalan-jalan ini. Paling banyak berapa orang?', passage='山を 歩く かい\nていいん　三十人\nさんかひ　二百円'),
    ],
    kucing='ace',
)
