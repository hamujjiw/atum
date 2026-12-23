from jftbuku import Bab, Hari, Kata, Teks, Ungkapan, soal

BAB = Bab(
    1, 'Hari pertama kerja', 'First day at work', 'Kerja: perkenalan, tempat, dan aturan hari pertama',
    cando=[308, 309, 311, 322, 340, 366, 369],
    bisa=['memperkenalkan diri di depan rekan kerja', 'mengerti petunjuk tempat dan jam kerja', 'membaca papan nama staf'],
    paw=[1, 11, 10, 70],
    hari=[
        Hari('Tempat kerja', [
            Kata('{工場|こうじょう}', 'pabrik', 'factory', 'ここは パンの {工場|こうじょう}です。', 'Ini pabrik roti.', 'This is a bread factory.'),
            Kata('{事務所|じむしょ}', 'kantor', 'office', '{事務所|じむしょ}は {二階|にかい}に あります。', 'Kantornya ada di lantai dua.', 'The office is on the second floor.'),
            Kata('{食堂|しょくどう}', 'kantin', 'cafeteria', '{食堂|しょくどう}で {昼|ひる}ごはんを {食|た}べます。', 'Saya makan siang di kantin.', 'I eat lunch in the cafeteria.'),
        ], [
            ('{社長|しゃちょう}は 【{事務所|じむしょ}】に います。', 'Direktur ada di kantor.'),
            ('この 【{工場|こうじょう}】で {車|くるま}を {作|つく}って います。', 'Di pabrik ini dibuat mobil.'),
        ]),
        Hari('Yang dipakai', [
            Kata('{制服|せいふく}', 'seragam', 'uniform', '{青|あお}い {制服|せいふく}を {着|き}て ください。', 'Tolong pakai seragam yang biru.', 'Please wear the blue uniform.'),
            Kata('{名札|なふだ}', 'tanda nama', 'name tag', '{名札|なふだ}を {忘|わす}れないで ください。', 'Jangan lupa tanda namanya.', 'Please don\'t forget your name tag.'),
            Kata('ロッカー', 'loker', 'locker', 'かばんを ロッカーに {入|い}れます。', 'Saya masukkan tas ke loker.', 'I put my bag in the locker.'),
        ], [
            ('【{名札|なふだ}】に {名前|なまえ}を {書|か}きます。', 'Saya tulis nama di tanda nama.'),
            ('{制服|せいふく}は 【ロッカー】の {中|なか}に あります。', 'Seragamnya ada di dalam loker.'),
        ]),
        Hari('Sebelum mulai kerja', [
            Kata('{更衣室|こういしつ}', 'ruang ganti', 'changing room', '{更衣室|こういしつ}で {服|ふく}を {着|き}かえます。', 'Saya ganti baju di ruang ganti.', 'I change clothes in the changing room.'),
            Kata('{朝礼|ちょうれい}', 'apel pagi', 'morning assembly', '{朝礼|ちょうれい}は {八時半|はちじはん}からです。', 'Apel pagi mulai pukul setengah sembilan.', 'The morning assembly starts at 8:30.'),
            Kata('{休憩室|きゅうけいしつ}', 'ruang istirahat', 'break room', '{休憩室|きゅうけいしつ}で お{茶|ちゃ}を {飲|の}んでも いいです。', 'Boleh minum teh di ruang istirahat.', 'You may drink tea in the break room.'),
        ], [
            ('【{朝礼|ちょうれい}】で {自己紹介|じこしょうかい}を しました。', 'Saya memperkenalkan diri di apel pagi.'),
            ('【{更衣室|こういしつ}】で {制服|せいふく}を {着|き}ます。', 'Saya pakai seragam di ruang ganti.'),
        ]),
        Hari('Orang di tempat kerja', [
            Kata('{先輩|せんぱい}', 'senior', 'senior colleague', '{先輩|せんぱい}が {仕事|しごと}を {教|おし}えて くれます。', 'Senior mengajari saya pekerjaannya.', 'My senior teaches me the work.'),
            Kata('{担当|たんとう}', 'yang bertugas', 'person in charge', '{掃除|そうじ}の {担当|たんとう}は だれですか。', 'Siapa yang bertugas bersih-bersih?', 'Who is in charge of cleaning?'),
            Kata('{出身|しゅっしん}', 'asal', 'where one is from', '{出身|しゅっしん}は バンドンです。', 'Saya berasal dari Bandung.', 'I am from Bandung.'),
        ], [
            ('わからない ときは 【{先輩|せんぱい}】に {聞|き}いて ください。', 'Kalau tidak tahu, tanya senior.'),
            ('レジの 【{担当|たんとう}】は ミコさんです。', 'Yang bertugas di kasir adalah Miko.'),
        ]),
    ],
    ungkapan=[
        Ungkapan('{今日|きょう}から お{世話|せわ}に なります。', 'Mulai hari ini mohon bantuannya.', 'I look forward to working with you from today.', 'Dipakai di hari pertama, sesudah menyebut nama.'),
        Ungkapan('{何|なん}と {読|よ}みますか。', 'Ini dibaca apa?', 'How do you read this?', 'Sambil menunjuk nama atau tulisan yang belum bisa dibaca.'),
        Ungkapan('もう{一度|いちど} お{願|ねが}いします。', 'Tolong sekali lagi.', 'Once more, please.', 'Kalau petunjuknya belum kedengaran jelas.'),
        Ungkapan('お{先|さき}に {失礼|しつれい}します。', 'Saya pulang duluan.', 'Excuse me for leaving before you.', 'Diucapkan ke yang masih bekerja. Jawabannya お{疲|つか}れさまでした。'),
    ],
    dialog={
        'judul': 'Lewat sini, ya', 'konteks': 'Hari pertama Ace di pabrik. Miko, seniornya, menunjukkan tempatnya.',
        'baris': [
            ('ace', 'はじめまして。エースです。{今日|きょう}から お{世話|せわ}に なります。', 'Salam kenal. Saya Ace. Mulai hari ini mohon bantuannya.', 'Nice to meet you. I am Ace. I look forward to working with you.'),
            ('miko', 'ミコです。よろしく。{出身|しゅっしん}は どちらですか。', 'Saya Miko. Senang bertemu. Asalnya dari mana?', 'I am Miko. Nice to meet you. Where are you from?'),
            ('ace', 'インドネシアの バンドンです。', 'Dari Bandung, Indonesia.', 'Bandung, Indonesia.'),
            ('miko', 'ここが {更衣室|こういしつ}です。{制服|せいふく}と {名札|なふだ}は ロッカーに あります。', 'Ini ruang gantinya. Seragam dan tanda nama ada di loker.', 'This is the changing room. Your uniform and name tag are in the locker.'),
            ('ace', 'はい。{朝礼|ちょうれい}は {何時|なんじ}からですか。', 'Baik. Apel paginya mulai pukul berapa?', 'OK. What time is the morning assembly?'),
            ('miko', '{八時半|はちじはん}からです。{食堂|しょくどう}の {前|まえ}に {来|き}て ください。', 'Mulai setengah sembilan. Datang ke depan kantin.', 'From 8:30. Please come to the front of the cafeteria.'),
        ],
        'tanya': [
            ('Ace mengambil seragam di kantor.', False, 'Seragamnya di ロッカー.'),
            ('Apel pagi mulai pukul 08.30.', True, '{八時半|はちじはん}からです.'),
            ('Apel paginya di depan ruang ganti.', False, 'Tempatnya {食堂|しょくどう}の {前|まえ}.'),
        ],
    },
    teks=[
        Teks('papan', 'Papan di dinding pabrik. Baca sebelum mulai kerja.', '{一日|いちにち}の {予定|よてい}', [
            ('{八時半|はちじはん}', '{朝礼|ちょうれい}（{食堂|しょくどう}の {前|まえ}）'),
            ('{九時|くじ}', '{仕事|しごと}'),
            ('{十二時|じゅうにじ}', '{昼休|ひるやす}み'),
            ('{一時|いちじ}', '{仕事|しごと}'),
            ('{五時半|ごじはん}', '{掃除|そうじ}'),
            '{昼休|ひるやす}みは {休憩室|きゅうけいしつ}も {使|つか}えます。',
        ], [('Pukul berapa mulai kerja sesudah istirahat siang?', 'Pukul 1 siang ({一時|いちじ})'),
            ('Pukul 17.30 semua orang melakukan apa?', 'Bersih-bersih ({掃除|そうじ})')],
            'Di papan, orang menulis singkat tanpa です. Cari jamnya dulu, baru kegiatannya.'),
        Teks('memo', 'Perkenalan staf baru di papan pengumuman.', '{新|あたら}しい スタッフ', [
            '{名前|なまえ}：エース', '{出身|しゅっしん}：インドネシア', '{担当|たんとう}：{工場|こうじょう}の {二階|にかい}',
            'サッカーが {好|す}きです。{先輩|せんぱい}と {早|はや}く {話|はな}したいです。どうぞ よろしく。',
        ], [('Ace bertugas di mana?', 'Lantai dua pabrik ({工場|こうじょう}の {二階|にかい})'),
            ('Ace suka apa?', 'Sepak bola (サッカー)')]),
    ],
    giliran=('Tulis perkenalanmu buat papan staf: nama, asal, dan yang kamu suka.', '{名前|なまえ}は エースです。{出身|しゅっしん}は インドネシアです。サッカーが {好|す}きです。', 'Nama saya Ace. Saya berasal dari Indonesia. Saya suka sepak bola.'),
    soal=[
        soal('konteks', ['せいふく', 'なふだ', 'しょくどう'], ['せいふく'], 'きます dipakai untuk baju, jadi yang pas せいふく (seragam). なふだ artinya tanda nama.', text='仕事の ときは、（　）を 着て ください。'),
        soal('baca', ['しごと', 'しこと', 'じごと'], ['しごと'], '仕事 dibaca しごと, artinya pekerjaan.', text='九時から 仕事を 始めます。', mark='仕事'),
        soal('kanjiPas', ['休む', '使う', '待つ'], ['やすむ'], 'きゅうけいしつ itu ruang istirahat, jadi 休む (istirahat).', text='十二時に きゅうけいしつで（　）。'),
        soal('pilih', ['から', 'まで', 'だけ', 'しか'], ['ちょうれい'], 'Miko menyebut waktu mulai, jadi から (mulai dari).', ask='Ace bertanya soal apel pagi. Pilih yang masuk ke kurung.', passage='エース：ちょうれいは 何時（　）ですか。\nミコ：八時半に 始まりますよ。'),
        soal('pilih', ['書いて', '書く', '書いた', '書かない'], ['なふだ'], 'Sebelum ください pakai bentuk て: 書いて ください (tolong tulis).', ask='Miko memberi tanda nama. Pilih yang masuk ke kurung.', passage='ミコ：ここに 名前を（　）ください。\nエース：はい、わかりました。'),
        soal('ungkapan', ['お先に しつれいします', 'おじゃましました', 'おだいじに どうぞ'], ['しつれいします'], 'Ace pulang duluan, jadi お先に しつれいします. おじゃましました diucapkan waktu pulang dari rumah orang.', ask='Pukul enam sore, Ace mau pulang. Miko masih bekerja.', passage='エース：（　）。\nミコ：おつかれさまでした。'),
        soal('obrolan', ['Kantin', 'Kantor', 'Ruang ganti'], ['しょくどう'], 'Miko bilang しょくどうで たべましょう, jadi mereka ke kantin.', ask='Ace dan Miko bicara waktu istirahat. Mereka mau ke mana?', audio=[('ace', 'ミコさん、ひるごはんは どこで たべますか。'), ('miko', 'いつも きゅうけいしつで たべます。でも、きょうは しょくどうで たべましょう。'), ('ace', 'いいですね。いきましょう。')]),
        soal('layanan', ['Lantai satu', 'Lantai dua', 'Lantai tiga'], ['じむしょ'], 'じむしょは にかいです. Lantai satu itu ruang ganti.', ask='Ace bertanya di pintu masuk. Kantornya di lantai berapa?', audio=[('ace', 'すみません。じむしょは いっかいですか。'), ('guide', 'いいえ、いっかいは こういしつです。じむしょは にかいです。'), ('ace', 'ありがとうございます。')]),
        soal('pengumuman', ['Tanda nama', 'Seragam', 'Sepatu'], ['なふだ'], 'なふだは じむしょで もらって ください: tanda namanya diambil di kantor.', ask='Kamu dengar ini di apel pagi. Apa yang diambil di kantor?', audio=[('guide', 'おはようございます。きょうから あたらしい スタッフが きます。'), ('guide', 'せいふくは ロッカーの なかに あります。'), ('guide', 'なふだは じむしょで もらって ください。')]),
        soal('pesan', ['しょくどうの 前', 'じむしょの 中', 'こうじょうの 外'], ['しょくどう'], 'しょくどうの 前で 待って います: Miko menunggu di depan kantin.', ask='Ada pesan dari Miko buat Ace. Mereka ketemu di mana?', passage='エースさんへ\nあしたは 八時に 来て ください。\nしょくどうの 前で 待って います。\nミコ'),
        soal('info', ['八時半', '九時', '十二時'], ['ちょうれい'], 'ちょうれい 八時半: apel pagi pukul setengah sembilan. Kerja mulai pukul 9.', ask='Kamu lihat papan ini. Apel paginya pukul berapa?', passage='八時半　ちょうれい\n九時　　仕事\n十二時　昼休み'),
        soal('info', ['先に 聞く', '一人で する', '早く 帰る'], ['せんぱい'], 'せんぱいに 聞いて ください: tanya senior dulu.', ask='Kamu lihat tulisan ini di pabrik. Kalau tidak tahu, harus apa?', passage='わからない 時は、一人で しないで ください。\n先に せんぱいに 聞いて ください。'),
    ],
    kucing='ace',
)
