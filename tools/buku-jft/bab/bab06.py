from jftbuku import Bab, Hari, Kata, Teks, Ungkapan, soal

BAB = Bab(
    6, 'Naik kereta dan bus', 'Trains and buses', 'Di luar: stasiun, halte, dan pengumuman kereta',
    cando=[1, 2, 3, 5, 6, 8, 12, 268, 290],
    bisa=['membaca jadwal dan papan stasiun', 'bertanya kereta mana yang benar', 'mengerti pengumuman kereta telat'],
    paw=[19, 31, 45, 87],
    hari=[
        Hari('Di stasiun', [
            Kata('{時刻表|じこくひょう}', 'jadwal kereta', 'timetable', '{時刻表|じこくひょう}で {電車|でんしゃ}の {時間|じかん}を {見|み}ます。', 'Saya lihat jam kereta di jadwal.', 'I check the train time on the timetable.'),
            Kata('{番線|ばんせん}', 'jalur', 'platform number', '{京都|きょうと}へ {行|い}く {電車|でんしゃ}は {三番線|さんばんせん}です。', 'Kereta ke Kyoto di jalur 3.', 'The train to Kyoto leaves from platform 3.'),
            Kata('{方面|ほうめん}', 'arah, jurusan', 'direction', 'これは {大阪|おおさか}{方面|ほうめん}の バスです。', 'Ini bus arah Osaka.', 'This is the bus for Osaka.'),
        ], [
            ('バスていの 【{時刻表|じこくひょう}】を {見|み}ました。', 'Saya lihat jadwal di halte.'),
            ('{東京|とうきょう}【{方面|ほうめん}】の {電車|でんしゃ}は どれですか。', 'Kereta arah Tokyo yang mana?'),
        ]),
        Hari('Jenis kereta', [
            Kata('{急行|きゅうこう}', 'kereta ekspres', 'express train', '{急行|きゅうこう}は {小|ちい}さい {駅|えき}に {止|と}まりません。', 'Kereta ekspres tidak berhenti di stasiun kecil.', 'The express doesn\'t stop at small stations.'),
            Kata('{各駅停車|かくえきていしゃ}', 'kereta tiap stasiun', 'local train', '{各駅停車|かくえきていしゃ}は {全部|ぜんぶ}の {駅|えき}に {止|と}まります。', 'Kereta ini berhenti di semua stasiun.', 'The local train stops at every station.'),
            Kata('{終電|しゅうでん}', 'kereta terakhir', 'last train', '{終電|しゅうでん}は {十二時|じゅうにじ} {五分|ごふん}です。', 'Kereta terakhir pukul 12.05.', 'The last train is at 12:05.'),
        ], [
            ('{遅|おそ}く なって、【{終電|しゅうでん}】に {間|ま}に {合|あ}いませんでした。', 'Kemalaman, jadi tidak sempat naik kereta terakhir.'),
            ('{急|いそ}いで いるので、【{急行|きゅうこう}】に {乗|の}ります。', 'Karena buru-buru, saya naik kereta ekspres.'),
        ]),
        Hari('Ongkos', [
            Kata('{運賃|うんちん}', 'ongkos', 'fare', '{運賃|うんちん}は {二百十円|にひゃくじゅうえん}です。', 'Ongkosnya 210 yen.', 'The fare is 210 yen.'),
            Kata('チャージ', 'isi saldo', 'topping up', 'カードに {千円|せんえん} チャージします。', 'Saya isi saldo kartu 1.000 yen.', 'I top up my card with 1,000 yen.'),
            Kata('{乗|の}り{越|こ}す', 'kelewatan stasiun', 'to ride past one\'s stop', '{寝|ね}て いて、{駅|えき}を {乗|の}り{越|こ}しました。', 'Saya ketiduran dan kelewatan stasiun.', 'I fell asleep and missed my stop.'),
        ], [
            ('お{金|かね}が {足|た}りないので、カードに 【チャージ】します。', 'Uangnya kurang, jadi saya isi saldo kartu.'),
            ('バスの 【{運賃|うんちん}】は {降|お}りる {時|とき}に {払|はら}います。', 'Ongkos bus dibayar waktu turun.'),
        ]),
        Hari('Masalah dan sopan santun', [
            Kata('{運休|うんきゅう}', 'tidak beroperasi', 'service cancelled', '{台風|たいふう}で {電車|でんしゃ}が {運休|うんきゅう}です。', 'Keretanya tidak jalan karena topan.', 'The trains are cancelled because of the typhoon.'),
            Kata('{優先席|ゆうせんせき}', 'kursi prioritas', 'priority seat', '{優先席|ゆうせんせき}は お{年寄|としよ}りの {席|せき}です。', 'Kursi prioritas itu tempat orang lanjut usia.', 'Priority seats are for elderly people.'),
            Kata('{忘|わす}れ{物|もの}', 'barang tertinggal', 'lost item', '{電車|でんしゃ}に {忘|わす}れ{物|もの}を しました。', 'Barang saya tertinggal di kereta.', 'I left something on the train.'),
        ], [
            ('{雪|ゆき}で バスが 【{運休|うんきゅう}】に なったと メッセージが {来|き}ました。', 'Ada pesan, busnya tidak beroperasi karena salju.'),
            ('{駅員|えきいん}さん、かさの 【{忘|わす}れ{物|もの}】は ありませんか。', 'Permisi, ada payung yang tertinggal?'),
        ]),
    ],
    ungkapan=[
        Ungkapan('この {電車|でんしゃ}は {京都|きょうと}に {行|い}きますか。', 'Kereta ini ke Kyoto?', 'Does this train go to Kyoto?', 'Tanya sebelum naik, sambil menunjuk keretanya.'),
        Ungkapan('{何番線|なんばんせん}ですか。', 'Jalur berapa?', 'Which platform is it?', 'Kalau belum tahu harus menunggu di mana.'),
        Ungkapan('どこで {乗|の}り{換|か}えますか。', 'Pindah keretanya di mana?', 'Where do I change trains?', 'Untuk perjalanan yang harus ganti kereta.'),
        Ungkapan('{次|つぎ}の {駅|えき}で {降|お}ります。', 'Saya turun di stasiun berikutnya.', 'I get off at the next station.', 'Dipakai juga di kereta penuh supaya diberi jalan.'),
    ],
    dialog={
        'judul': 'Jalur berapa?', 'konteks': 'Mochi mau ke Kobe dan bertanya ke petugas stasiun.',
        'baris': [
            ('mochi', 'すみません、{神戸|こうべ}{方面|ほうめん}は {何番線|なんばんせん}ですか。', 'Permisi, kereta arah Kobe jalur berapa?', 'Excuse me, which platform is the train for Kobe?'),
            ('atum', '{二番線|にばんせん}です。{次|つぎ}の {急行|きゅうこう}は {十時|じゅうじ} {十分|じゅっぷん}です。', 'Jalur 2. Ekspres berikutnya pukul 10.10.', 'Platform 2. The next express is at 10:10.'),
            ('mochi', '{運賃|うんちん}は いくらですか。', 'Ongkosnya berapa?', 'How much is the fare?'),
            ('atum', '{四百円|よんひゃくえん}です。カードは {使|つか}えますよ。', '400 yen. Bisa pakai kartu.', '400 yen. You can use a card.'),
            ('mochi', 'じゃあ、チャージします。{乗|の}り{換|か}えは ありますか。', 'Kalau begitu saya isi saldo dulu. Ada pindah kereta?', 'Then I will top up. Do I need to change trains?'),
            ('atum', 'いいえ、ありません。{各駅停車|かくえきていしゃ}に {乗|の}らないで くださいね。{遅|おそ}いですから。', 'Tidak ada. Jangan naik yang berhenti di tiap stasiun, ya, karena lambat.', 'No. Don\'t take the local train, because it is slow.'),
        ],
        'tanya': [
            ('Kereta ke Kobe berangkat dari jalur 2.', True, '{二番線|にばんせん}です.'),
            ('Mochi harus pindah kereta.', False, '{乗|の}り{換|か}え nya tidak ada.'),
            ('Petugas menyarankan naik kereta tiap stasiun.', False, 'Justru jangan, karena lambat ({遅|おそ}い).'),
        ],
    },
    teks=[
        Teks('papan', 'Papan jadwal di stasiun, pukul 09.50.', '{時刻表|じこくひょう}', [
            ('{時間|じかん}', '{方面|ほうめん}', '{番線|ばんせん}'),
            ('{十時|じゅうじ}', '{大阪|おおさか}（{急行|きゅうこう}）', '{一|いち}'),
            ('{十時|じゅうじ} {五分|ごふん}', '{京都|きょうと}（{各駅|かくえき}）', '{二|に}'),
            ('{十時|じゅうじ} {二十分|にじゅっぷん}', '{大阪|おおさか}（{各駅|かくえき}）', '{一|いち}'),
        ], [('Kereta ekspres ke Osaka berangkat pukul berapa?', 'Pukul 10.00 ({十時|じゅうじ})'), ('Mau ke Kyoto, tunggu di jalur berapa?', 'Jalur 2 ({二番線|にばんせん})')],
            '{各駅|かくえき} di papan adalah singkatan dari {各駅停車|かくえきていしゃ}.'),
        Teks('papan', 'Pengumuman di layar stasiun.', 'お{知|し}らせ', [
            '{大雨|おおあめ}で {電車|でんしゃ}が {遅|おく}れて います。', '{急行|きゅうこう}は {運休|うんきゅう}です。', '{各駅停車|かくえきていしゃ}に お{乗|の}りください。',
        ], [('Kenapa keretanya telat?', 'Hujan deras ({大雨|おおあめ})'), ('Sekarang bisa naik kereta apa?', 'Kereta tiap stasiun ({各駅停車|かくえきていしゃ})')]),
    ],
    giliran=('Kamu kelewatan stasiun. Tulis pesan ke temanmu: ada di mana dan sampai pukul berapa.', 'ごめん、{駅|えき}を {乗|の}り{越|こ}しました。{今|いま} {大阪|おおさか}です。{二時半|にじはん}に {着|つ}きます。', 'Maaf, aku kelewatan stasiun. Sekarang di Osaka. Sampai pukul setengah tiga.'),
    soal=[
        soal('konteks', ['しゅうでん', 'うんちん', 'たんとう'], ['しゅうでん'], 'Kereta terakhir malam hari itu しゅうでん.', text='もう 十二時ですよ。（　）に 間に 合いますか。'),
        soal('baca', ['つきます', 'ききます', 'いきます'], ['つきます'], '着きます dibaca つきます, artinya sampai.', text='電車は 三時に 駅に 着きます。', mark='着きます'),
        soal('kanjiPas', ['遅く', '軽く', '甘く'], ['おくれる'], 'Keretanya tidak datang tepat waktu, jadi 遅く なります (jadi telat).', text='雨で 電車が（　）なります。'),
        soal('pilih', ['に', 'を', 'で', 'が'], ['のります'], 'Naik kendaraan memakai に: 電車に のる. Turun memakai を.', ask='Mochi bertanya di stasiun. Pilih yang masuk ke kurung.', passage='モチ：こうべへ 行きたいんですが。\nエース：二ばんせんの 電車（　）のって ください。'),
        soal('pilih', ['いそげば', 'いそぐのに', 'いそいで', 'いそぐまで'], ['いそげば'], '～ば artinya kalau: kalau buru-buru, masih sempat.', ask='Keretanya berangkat 5 menit lagi. Pilih yang masuk ke kurung.', passage='ミコ：間に 合いますか。\nエース：（　）、だいじょうぶですよ。'),
        soal('ungkapan', ['どこですか', 'いくらですか', 'いつですか'], ['どこ'], 'Atum menjawab nomor jalur, jadi yang ditanya tempatnya: どこですか.' , ask='Miko mencari kereta di stasiun.', passage='ミコ：おおさかほうめんは（　）。\nアトム：三ばんせんです。'),
        soal('obrolan', ['Naik bus', 'Naik taksi', 'Jalan kaki'], ['うんきゅう'], 'でんしゃが うんきゅう, lalu mereka sepakat バスで いきましょう.', ask='Ace dan Miko di stasiun. Mereka jadi pergi naik apa?', audio=[('ace', 'でんしゃは ゆきで うんきゅうですね。'), ('miko', 'じこくひょうを みましょうか。タクシーで いきますか。'), ('ace', 'タクシーは たかいです。バスで いきましょう。'), ('miko', 'そうですね。')]),
        soal('layanan', ['Payung', 'Tas', 'Topi'], ['わすれもの'], 'くろい かさ: yang tertinggal payung hitam.', ask='Mochi bicara dengan petugas. Apa yang tertinggal?', audio=[('mochi', 'すみません、でんしゃに わすれものを しました。'), ('guide', 'どんな ものですか。'), ('mochi', 'くろい かさです。ゆうせんせきの まえに おきました。')]),
        soal('pengumuman', ['Jalur 1', 'Jalur 2', 'Jalur 4'], ['ばんせん'], 'よんばんせんに へんこう: pindah ke jalur 4.', ask='Kamu dengar ini di stasiun. Kereta ke Kyoto sekarang di jalur berapa?', audio=[('guide', 'おしらせします。'), ('guide', 'きょうとほうめんの でんしゃは、にばんせんから よんばんせんに へんこうに なりました。'), ('guide', 'ごちゅういください。')]),
        soal('pesan', ['駅を のりこした', '電車が おくれた', 'かさを わすれた'], ['のりこす'], 'のりこしました artinya kelewatan stasiun karena tidur.', ask='Ada pesan dari Miko. Kenapa Miko telat?', passage='ごめんなさい。\n電車で ねて いて、駅を のりこしました。\n今 もどって います。\n十分後に 着きます。'),
        soal('info', ['九時半', '九時', '十時'], ['きゅうこう'], 'きゅうこう 九時半: ekspres pukul setengah sepuluh.', ask='Kamu mau naik kereta ekspres. Pukul berapa?', passage='九時　　かくえきていしゃ\n九時半　きゅうこう\n十時　　かくえきていしゃ'),
        soal('info', ['お年より', '学生', '店の 人'], ['ゆうせんせき'], 'ゆうせんせき diutamakan untuk orang tua dan yang sakit.', ask='Kamu lihat tulisan ini di bus. Kursi ini untuk siapa?', passage='ゆうせんせき\nお年よりや 体の 悪い 人の せきです。'),
    ],
    kucing='mochi',
)
