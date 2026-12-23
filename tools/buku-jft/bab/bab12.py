from jftbuku import Bab, Hari, Kata, Teks, Ungkapan, soal

BAB = Bab(
    12, 'Kantor kota dan formulir', 'City office and forms', 'Di luar: lapor alamat, asuransi, dan isi formulir',
    cando=[76, 81, 82, 83, 86, 104, 105],
    bisa=['mengisi nama, tanggal lahir, dan alamat', 'mengurus alamat dan asuransi di loket', 'minta bantuan kalau tidak mengerti'],
    paw=[12, 39, 50, 69],
    hari=[
        Hari('Di kantor kota', [
            Kata('{市役所|しやくしょ}', 'kantor kota', 'city hall', '{市役所|しやくしょ}は {駅|えき}の {北|きた}に あります。', 'Kantor kota ada di utara stasiun.', 'City hall is north of the station.'),
            Kata('{番号札|ばんごうふだ}', 'nomor antrean', 'number ticket', '{番号札|ばんごうふだ}を {取|と}って、お{待|ま}ちください。', 'Ambil nomor antrean lalu tunggu.', 'Please take a number and wait.'),
            Kata('{用紙|ようし}', 'lembar formulir', 'form', 'この {用紙|ようし}に {住所|じゅうしょ}を {書|か}きます。', 'Alamatnya ditulis di lembar ini.', 'I write my address on this form.'),
        ], [
            ('【{番号札|ばんごうふだ}】の {番号|ばんごう}は {二十三|にじゅうさん}です。', 'Nomor antrean saya 23.'),
            ('{引|ひ}っ{越|こ}したので、【{市役所|しやくしょ}】に {行|い}きます。', 'Saya pindah rumah, jadi ke kantor kota.'),
        ]),
        Hari('Mengisi nama', [
            Kata('{記入|きにゅう}', 'mengisi', 'filling in', '{黒|くろ}い ペンで {記入|きにゅう}して ください。', 'Tolong isi dengan pena hitam.', 'Please fill it in with a black pen.'),
            Kata('{氏名|しめい}', 'nama lengkap', 'full name', '{氏名|しめい}は カタカナで {書|か}いて ください。', 'Tulis nama lengkap dengan katakana.', 'Please write your full name in katakana.'),
            Kata('{生年月日|せいねんがっぴ}', 'tanggal lahir', 'date of birth', '{生年月日|せいねんがっぴ}を {教|おし}えて ください。', 'Tolong beri tahu tanggal lahirnya.', 'Please tell me your date of birth.'),
        ], [
            ('{用紙|ようし}に {名前|なまえ}と {住所|じゅうしょ}を 【{記入|きにゅう}】しました。', 'Saya isi nama dan alamat di formulir.'),
            ('わたしの 【{生年月日|せいねんがっぴ}】は {二千四年|にせんよねん} {五月|ごがつ} {三日|みっか}です。', 'Tanggal lahir saya 3 Mei 2004.'),
        ]),
        Hari('Identitas', [
            Kata('{国籍|こくせき}', 'kewarganegaraan', 'nationality', '{国籍|こくせき}は インドネシアです。', 'Kewarganegaraan saya Indonesia.', 'My nationality is Indonesian.'),
            Kata('{在留|ざいりゅう}カード', 'kartu izin tinggal', 'residence card', '{在留|ざいりゅう}カードを {見|み}せて ください。', 'Tolong tunjukkan kartu izin tinggal.', 'Please show me your residence card.'),
            Kata('サイン', 'tanda tangan', 'signature', 'ここに サインを お{願|ねが}いします。', 'Tolong tanda tangan di sini.', 'Please sign here.'),
        ], [
            ('いつも 【{在留|ざいりゅう}カード】を {持|も}って いなければ なりません。', 'Kartu izin tinggal harus selalu dibawa.'),
            ('{書類|しょるい}を {読|よ}んでから、【サイン】を しました。', 'Saya tanda tangan sesudah membaca dokumennya.'),
        ]),
        Hari('Asuransi dan pajak', [
            Kata('{保険|ほけん}', 'asuransi', 'insurance', '{会社|かいしゃ}の {保険|ほけん}に {入|はい}って います。', 'Saya ikut asuransi kantor.', 'I am on the company\'s insurance.'),
            Kata('{税金|ぜいきん}', 'pajak', 'tax', '{給料|きゅうりょう}から {税金|ぜいきん}を {払|はら}います。', 'Pajak dibayar dari gaji.', 'Tax is paid from my salary.'),
            Kata('{証明書|しょうめいしょ}', 'surat keterangan', 'certificate', '{証明書|しょうめいしょ}は {一枚|いちまい} {三百円|さんびゃくえん}です。', 'Surat keterangan 300 yen per lembar.', 'A certificate is 300 yen each.'),
        ], [
            ('{病気|びょうき}の {時|とき}の ために、【{保険|ほけん}】に {入|はい}ります。', 'Saya ikut asuransi untuk jaga-jaga kalau sakit.'),
            ('{市役所|しやくしょ}で {住所|じゅうしょ}の 【{証明書|しょうめいしょ}】を もらいました。', 'Saya mendapat surat keterangan alamat di kantor kota.'),
        ]),
    ],
    ungkapan=[
        Ungkapan('{住所|じゅうしょ}を {変|か}えたいんですが。', 'Saya mau mengubah alamat.', 'I would like to change my address.', 'Kalimat pertama di loket sesudah pindah rumah.'),
        Ungkapan('{書|か}き{方|かた}が わかりません。', 'Saya tidak tahu cara mengisinya.', 'I don\'t know how to fill it in.', 'Tunjukkan kertasnya sambil bertanya.'),
        Ungkapan('ゆっくり {話|はな}して いただけませんか。', 'Boleh tolong bicara pelan-pelan?', 'Could you speak slowly, please?', 'Tidak apa-apa dipakai berkali-kali.'),
        Ungkapan('インドネシア{語|ご}が {話|はな}せる {人|ひと}は いますか。', 'Ada yang bisa bahasa Indonesia?', 'Is there anyone who speaks Indonesian?', 'Banyak kantor kota punya bantuan bahasa.'),
    ],
    dialog={
        'judul': 'Lapor alamat baru', 'konteks': 'Ace baru pindah dan datang ke kantor kota. Miko petugasnya.',
        'baris': [
            ('miko', '{番号札|ばんごうふだ} {十五番|じゅうごばん}の {方|かた}、どうぞ。', 'Nomor antrean 15, silakan.', 'Number 15, please.'),
            ('ace', '{先週|せんしゅう} {引|ひ}っ{越|こ}しました。{住所|じゅうしょ}を {変|か}えたいんですが。', 'Minggu lalu saya pindah. Mau mengubah alamat.', 'I moved last week. I would like to change my address.'),
            ('miko', 'この {用紙|ようし}に {氏名|しめい}と {住所|じゅうしょ}を {記入|きにゅう}して ください。', 'Tolong isi nama lengkap dan alamat di lembar ini.', 'Please fill in your full name and address on this form.'),
            ('ace', 'はい。{書|か}きました。{保険|ほけん}も ここで できますか。', 'Baik. Sudah saya tulis. Asuransi juga bisa di sini?', 'OK. I have written it. Can I do the insurance here too?'),
            ('miko', '{保険|ほけん}は {二階|にかい}の {窓口|まどぐち}です。{在留|ざいりゅう}カードは ありますか。', 'Asuransi di loket lantai dua. Ada kartu izin tinggalnya?', 'Insurance is at the counter on the second floor. Do you have your residence card?'),
            ('ace', 'はい、これです。', 'Ada, ini.', 'Yes, here it is.'),
        ],
        'tanya': [
            ('Ace pindah minggu lalu.', True, '{先週|せんしゅう} {引|ひ}っ{越|こ}しました.'),
            ('Asuransi diurus di loket yang sama.', False, 'Di loket lantai dua ({二階|にかい}の {窓口|まどぐち}).'),
            ('Ace lupa membawa kartu izin tinggal.', False, 'Dia menunjukkannya: はい、これです.'),
        ],
    },
    teks=[
        Teks('formulir', 'Formulir yang sudah diisi Ace.', '{申込|もうしこみ}{用紙|ようし}', [
            ('{氏名|しめい}', 'エース'),
            ('{国籍|こくせき}', 'インドネシア'),
            ('{生年月日|せいねんがっぴ}', '{二千三年|にせんさんねん} {八月|はちがつ} {十日|とおか}'),
            ('{電話|でんわ}', '{会社|かいしゃ}の {電話|でんわ}'),
        ], [('Ace lahir kapan?', '10 Agustus 2003 ({二千三年|にせんさんねん} {八月|はちがつ} {十日|とおか})'), ('Nomor telepon siapa yang ditulis?', 'Telepon kantor ({会社|かいしゃ}の {電話|でんわ})')],
            'Urutan tanggal di Jepang: tahun, bulan, lalu hari.'),
        Teks('papan', 'Papan di pintu masuk kantor kota.', '{市役所|しやくしょ}の ご{案内|あんない}', [
            ('{一階|いっかい}', '{住所|じゅうしょ}、{証明書|しょうめいしょ}'),
            ('{二階|にかい}', '{保険|ほけん}'),
            ('{三階|さんがい}', '{税金|ぜいきん}'),
            '{先|さき}に {番号札|ばんごうふだ}を お{取|と}りください。',
        ], [('Mau bertanya soal pajak, ke lantai berapa?', 'Lantai 3 ({三階|さんがい})'), ('Apa yang diambil lebih dulu?', 'Nomor antrean ({番号札|ばんごうふだ})')]),
    ],
    giliran=('Isi datamu sendiri: nama lengkap, kewarganegaraan, tanggal lahir, dan pekerjaan.', '{氏名|しめい}：リナ。{国籍|こくせき}：インドネシア。{生年月日|せいねんがっぴ}：{二千四年|にせんよねん} {五月|ごがつ} {三日|みっか}。{仕事|しごと}：{工場|こうじょう}の {仕事|しごと}。', 'Nama: Rina. Kewarganegaraan: Indonesia. Tanggal lahir: 3 Mei 2004. Pekerjaan: kerja di pabrik.'),
    soal=[
        soal('konteks', ['きにゅう', 'うんてん', 'ちゅうもん'], ['きにゅう'], 'Mengisi formulir itu きにゅう.', text='この ようしに 名前と 電話を（　）して ください。'),
        soal('baca', ['じゅうしょ', 'しゅうしょ', 'じゅしょう'], ['じゅうしょ'], '住所 dibaca じゅうしょ (alamat).', text='新しい 住所を 書いて ください。', mark='住所'),
        soal('kanjiPas', ['名前', '時間', '場所'], ['なまえ'], 'しめい artinya nama lengkap, jadi yang ditulis 名前.', text='しめいの 所には（　）を 書きます。'),
        soal('pilih', ['方が', '時が', '所が', '人が'], ['かく'], '書き方 artinya cara menulis.' , ask='Ace bingung mengisi formulir. Pilih yang masuk ke kurung.', passage='エース：すみません、\n　　　　書き（　）わかりません。\nミコ：ここに しめいを 書きます。'),
        soal('pilih', ['なければ', 'なくても', 'ないで', 'なくて'], ['もつ'], '～なければ なりません artinya harus.', ask='Miko menjelaskan ke Ace. Pilih yang masuk ke kurung.', passage='ミコ：ざいりゅうカードは いつも\n　　　持って い（　）なりません。\nエース：わかりました。'),
        soal('ungkapan', ['ゆっくり 話して ください', 'ゆっくり 休んで ください', 'ゆっくり 歩いて ください'], ['ゆっくり'], 'Tidak menangkap karena terlalu cepat, jadi minta 話して (bicara) pelan.', ask='Miko bicara terlalu cepat. Ace tidak mengerti.', passage='エース：すみません。（　）。\nミコ：はい、わかりました。'),
        soal('obrolan', ['Alamat', 'Asuransi', 'Pajak'], ['ほけん'], 'ほけんの ことを ききたい: soal asuransi.', ask='Ace menelepon kantor kota. Dia bertanya soal apa?', audio=[('ace', 'もしもし、ほけんの ことを ききたいんですが。'), ('guide', 'じゅうしょは もう かえましたか。'), ('ace', 'はい、せんしゅう かえました。')]),
        soal('layanan', ['Tanda tangan', 'Bayar', 'Fotokopi'], ['サイン'], 'さいごに ここに サインを: diminta tanda tangan.', ask='Ace di loket. Sekarang dia diminta apa?', audio=[('ace', 'これで いいですか。'), ('guide', 'はい。こくせきも せいねんがっぴも だいじょうぶです。'), ('guide', 'では、ここに サインを おねがいします。')]),
        soal('pengumuman', ['Loket 2', 'Loket 4', 'Loket 7'], ['ばんごうふだ'], 'ななばんの まどぐち: loket 7. Nomor antreannya 24.', ask='Nomor antreanmu 24. Kamu pergi ke loket berapa?', audio=[('guide', 'ばんごうふだ にじゅうよんばんの かた、'), ('guide', 'ななばんの まどぐちへ どうぞ。'), ('guide', 'にじゅうごばんの かたは もう すこし おまちください。')]),
        soal('pesan', ['ぜいきんを はらう', '休みを きめる', '家を 借りる'], ['ぜいきん'], 'ぜいきんを はらって ください: diminta membayar pajak.', ask='Ada surat dari kantor kota. Ace harus apa?', passage='エースさま\n九月 十日までに ぜいきんを\nはらって ください。\nコンビニでも はらえます。\n　　　　　　　しやくしょ'),
        soal('info', ['一かい', '二かい', '三かい'], ['しょうめいしょ'], 'しょうめいしょ 一かい: surat keterangan di lantai 1.', ask='Kamu perlu surat keterangan. Ke lantai berapa?', passage='一かい　しょうめいしょ\n二かい　ほけん\n三かい　ぜいきん'),
        soal('info', ['ペン', 'カード', 'お金'], ['ペン'], '青い ペンで 書いて ください: yang dipakai pena biru.', ask='Kamu lihat tulisan ini di meja formulir. Yang dipakai apa?', passage='青い ペンで 書いて ください。\nまちがえた 時は、新しい ようしに\n書いて ください。'),
    ],
    kucing='miko',
)
