from jftbuku import Bab, Hari, Kata, Teks, Ungkapan, soal

BAB = Bab(
    2, 'Jadwal, izin, dan telat', 'Shifts, days off, and being late', 'Kerja: jam kerja, izin, dan telepon ke kantor',
    cando=[309, 326, 350, 357, 358, 359, 367, 368, 373],
    bisa=['membaca jadwal kerja', 'menelepon kalau telat atau sakit', 'minta izin dan tukar jadwal'],
    paw=[11, 68, 66, 87],
    hari=[
        Hari('Masuk dan pulang', [
            Kata('{出勤|しゅっきん}', 'masuk kerja', 'going to work', '{明日|あした}は {九時|くじ}に {出勤|しゅっきん}します。', 'Besok saya masuk kerja pukul 9.', 'Tomorrow I start work at 9.'),
            Kata('{退勤|たいきん}', 'selesai kerja', 'leaving work', '{退勤|たいきん}は {六時|ろくじ}です。', 'Selesai kerja pukul 6.', 'Work ends at 6.'),
            Kata('{予定表|よていひょう}', 'papan jadwal', 'schedule', '{予定表|よていひょう}に {名前|なまえ}を {書|か}いて ください。', 'Tolong tulis nama di papan jadwal.', 'Please write your name on the schedule.'),
        ], [
            ('{仕事|しごと}が {終|お}わったので、【{退勤|たいきん}】します。', 'Karena kerjanya selesai, saya pulang.'),
            ('【{予定表|よていひょう}】を {見|み}て、{来週|らいしゅう}の {休|やす}みを {確|たし}かめます。', 'Saya lihat papan jadwal untuk memastikan libur minggu depan.'),
        ]),
        Hari('Jenis shift', [
            Kata('{早番|はやばん}', 'shift pagi', 'early shift', '{早番|はやばん}は {朝|あさ} {六時|ろくじ}からです。', 'Shift pagi mulai pukul 6 pagi.', 'The early shift starts at 6 a.m.'),
            Kata('{遅番|おそばん}', 'shift siang', 'late shift', '{今日|きょう}は {遅番|おそばん}なので、{昼|ひる}まで {寝|ね}ます。', 'Hari ini shift siang, jadi saya tidur sampai siang.', 'I am on the late shift today, so I sleep until noon.'),
            Kata('{夜勤|やきん}', 'kerja malam', 'night shift', '{夜勤|やきん}の {後|あと}は {眠|ねむ}いです。', 'Sesudah kerja malam saya mengantuk.', 'I am sleepy after the night shift.'),
        ], [
            ('【{早番|はやばん}】の {日|ひ}は {五時|ごじ}に {起|お}きます。', 'Di hari shift pagi saya bangun pukul 5.'),
            ('【{夜勤|やきん}】は {夜|よる} {十時|じゅうじ}から {朝|あさ} {七時|しちじ}までです。', 'Kerja malam dari pukul 10 malam sampai 7 pagi.'),
        ]),
        Hari('Izin dan tukar jadwal', [
            Kata('{有給|ゆうきゅう}', 'cuti berbayar', 'paid leave', '{来月|らいげつ} {有給|ゆうきゅう}を {取|と}りたいです。', 'Bulan depan saya mau ambil cuti.', 'I want to take paid leave next month.'),
            Kata('{都合|つごう}', 'waktu yang cocok', 'convenience', '{土曜日|どようび}は {都合|つごう}が {悪|わる}いです。', 'Hari Sabtu saya tidak bisa.', 'Saturday is not good for me.'),
            Kata('{交代|こうたい}', 'gantian', 'switching turns', '{先輩|せんぱい}と {仕事|しごと}を {交代|こうたい}しました。', 'Saya gantian kerja dengan senior.', 'I switched work with my senior.'),
        ], [
            ('{来週|らいしゅう}の {都合|つごう}が {悪|わる}いので、【{交代|こうたい}】して いただけませんか。', 'Minggu depan saya tidak bisa. Boleh gantian?'),
            ('{国|くに}へ {帰|かえ}るので、【{有給|ゆうきゅう}】を {取|と}ります。', 'Karena mau pulang ke negara asal, saya ambil cuti.'),
        ]),
        Hari('Keluar sebentar dan gaji', [
            Kata('{外出中|がいしゅつちゅう}', 'sedang keluar', 'out of the office', '{店長|てんちょう}は {外出中|がいしゅつちゅう}です。', 'Kepala toko sedang keluar.', 'The manager is out.'),
            Kata('{戻|もど}る', 'kembali', 'to return', '{三時|さんじ}に {事務所|じむしょ}に {戻|もど}ります。', 'Saya kembali ke kantor pukul 3.', 'I will be back at the office at 3.'),
            Kata('{給料|きゅうりょう}', 'gaji', 'salary', '{給料|きゅうりょう}は {毎月|まいつき} {二十五日|にじゅうごにち}です。', 'Gajian tiap tanggal 25.', 'Payday is the 25th of every month.'),
        ], [
            ('ミコさんは 【{外出中|がいしゅつちゅう}】です。{二時|にじ}に {戻|もど}ります。', 'Miko sedang keluar. Kembali pukul 2.'),
            ('【{給料|きゅうりょう}】で {新|あたら}しい くつを {買|か}いました。', 'Saya beli sepatu baru dengan gaji.'),
        ]),
    ],
    ungkapan=[
        Ungkapan('{熱|ねつ}が あるので、{休|やす}ませて ください。', 'Saya demam, jadi mohon izin tidak masuk.', 'I have a fever, so please let me take the day off.', 'Alasan dulu pakai ので, baru minta izin.'),
        Ungkapan('{電車|でんしゃ}が {遅|おく}れて、{十分|じゅっぷん}ぐらい {遅|おそ}く なります。', 'Keretanya telat, saya terlambat sekitar 10 menit.', 'The train is late, so I will be about 10 minutes late.', 'Sebut perkiraan waktunya supaya yang menunggu tahu.'),
        Ungkapan('ご{迷惑|めいわく}を おかけして、すみません。', 'Maaf sudah merepotkan.', 'I am sorry for the trouble.', 'Diucapkan sesudah minta izin, atau waktu masuk lagi.'),
        Ungkapan('{都合|つごう}は いかがですか。', 'Bagaimana, waktunya bisa?', 'Does that time work for you?', 'Cara sopan menanyakan waktu orang lain.'),
    ],
    dialog={
        'judul': 'Telepon pagi-pagi', 'konteks': 'Miko sakit dan menelepon kepala toko, Mochi, sebelum jam kerja.',
        'baris': [
            ('miko', 'おはようございます。ミコです。すみません、{熱|ねつ}が あるので、{今日|きょう} {休|やす}ませて ください。', 'Selamat pagi, ini Miko. Maaf, saya demam, jadi mohon izin hari ini.', 'Good morning, this is Miko. I am sorry, I have a fever, so please let me take today off.'),
            ('mochi', 'だいじょうぶですか。{今日|きょう}は {早番|はやばん}ですね。', 'Tidak apa-apa? Hari ini kamu shift pagi, ya.', 'Are you all right? You are on the early shift today, right?'),
            ('miko', 'はい。エースさんが {交代|こうたい}して くれます。', 'Iya. Ace mau menggantikan saya.', 'Yes. Ace will cover for me.'),
            ('mochi', 'わかりました。{予定表|よていひょう}を {直|なお}します。', 'Baik. Papan jadwalnya saya ubah.', 'All right. I will fix the schedule.'),
            ('miko', 'ご{迷惑|めいわく}を おかけして、すみません。', 'Maaf sudah merepotkan.', 'I am sorry for the trouble.'),
            ('mochi', 'いいえ。ゆっくり {休|やす}んで、お{大事|だいじ}に。', 'Tidak apa-apa. Istirahat yang cukup, semoga cepat sembuh.', 'Not at all. Get some good rest and take care.'),
        ],
        'tanya': [
            ('Miko minta izin karena keretanya telat.', False, 'Alasannya {熱|ねつ}, demam.'),
            ('Ace menggantikan shift Miko.', True, 'エースさんが {交代|こうたい}して くれます.'),
            ('Hari ini Miko seharusnya kerja malam.', False, 'Seharusnya {早番|はやばん}, shift pagi.'),
        ],
    },
    teks=[
        Teks('papan', 'Papan jadwal minggu ini. Kamu Ace.', '{今週|こんしゅう}の {予定表|よていひょう}', [
            ('', '{月|げつ}', '{火|か}', '{水|すい}', '{木|もく}'),
            ('エース', '{早番|はやばん}', '{早番|はやばん}', '{休|やす}み', '{遅番|おそばん}'),
            ('ミコ', '{遅番|おそばん}', '{有給|ゆうきゅう}', '{早番|はやばん}', '{早番|はやばん}'),
            ('モチ', '{夜勤|やきん}', '{夜勤|やきん}', '{休|やす}み', '{夜勤|やきん}'),
        ], [('Hari apa Ace libur?', 'Rabu ({水曜日|すいようび})'), ('Siapa yang ambil cuti, dan hari apa?', 'Miko, hari Selasa ({火曜日|かようび})')],
            'Nama hari sering ditulis satu huruf saja: {月|げつ}, {火|か}, {水|すい}, {木|もく}, {金|きん}, {土|ど}, {日|にち}.'),
        Teks('memo', 'Catatan di meja kepala toko.', 'エースさんへ', [
            '{銀行|ぎんこう}へ {行|い}きます。{三時|さんじ}に {戻|もど}ります。', '{荷物|にもつ}が {届|とど}いたら、{受|う}け{取|と}って ください。', '{給料|きゅうりょう}の {話|はなし}は、{戻|もど}ってから しましょう。', 'モチ',
        ], [('Mochi ke mana, dan kembali pukul berapa?', 'Ke bank, kembali pukul 3 ({三時|さんじ})'), ('Ace diminta melakukan apa?', 'Menerima paket kalau sampai ({受|う}け{取|と}る)')]),
    ],
    giliran=('Tulis pesan ke kepala toko: kamu telat 20 menit. Sebut alasannya dan minta maaf.', 'おはようございます。バスが {遅|おく}れて、{二十分|にじゅっぷん}ぐらい {遅|おそ}く なります。すみません。', 'Selamat pagi. Busnya telat, jadi saya terlambat sekitar 20 menit. Maaf.'),
    soal=[
        soal('konteks', ['つごう', 'やきん', 'たんとう'], ['つごう'], 'つごうが 悪い artinya waktunya tidak cocok. やきん itu kerja malam.', text='すみません、金曜日は（　）が 悪いです。'),
        soal('baca', ['はやい', 'おそい', 'とおい'], ['はやい'], '早い dibaca はやい, artinya pagi atau cepat.', text='はやばんの 日は 朝が 早いです。', mark='早い'),
        soal('kanjiPas', ['始まる', '置く', '借りる'], ['はじまる'], 'Shift siang mulai pukul 1, jadi 始まる (mulai).', text='おそばんの しゅっきんは 一時です。仕事が（　）。'),
        soal('pilih', ['ので', 'のに', 'でも', 'まで'], ['ねつ'], 'ので memberi alasan dengan sopan. のに artinya padahal.', ask='Ace menelepon kantor. Pilih yang masuk ke kurung.', passage='エース：ねつが ある（　）、休ませて ください。\nモチ：わかりました。'),
        soal('pilih', ['もどります', 'もどって', 'もどったり', 'もどらせて'], ['もどる'], 'Kalimat selesai di sini, jadi pakai bentuk ます.', ask='Miko mau pergi sebentar. Pilih yang masuk ke kurung.', passage='ミコ：ゆうびんきょくへ 行きます。\n　　　二時に（　）。'),
        soal('ungkapan', ['おだいじに', 'おじゃまします', 'おかげさまで'], ['おだいじに'], 'おだいじに diucapkan ke orang yang sakit.', ask='Miko menelepon karena sakit. Kepala toko menjawab apa?', passage='ミコ：あたまが いたいので、今日は 休みます。\nモチ：わかりました。（　）。'),
        soal('obrolan', ['Sabtu', 'Minggu', 'Senin'], ['こうたい'], 'Ace ada keperluan Sabtu, lalu minta gantian: どようびを こうたい.', ask='Ace bicara dengan Miko. Hari apa yang ditukar?', audio=[('ace', 'ミコさん、どようびは ようじが あるんです。こうたいして いただけませんか。'), ('miko', 'いいですよ。じゃあ、わたしは にちようびに やすみますね。'), ('ace', 'ありがとうございます。たすかります。')]),
        soal('layanan', ['Pukul 1', 'Pukul 2', 'Pukul 3'], ['もどる'], 'さんじに もどります: kembali pukul 3. Pukul 1 itu waktu dia pergi.', ask='Kamu menelepon toko. Kepala toko kembali pukul berapa?', audio=[('guide', 'もうしわけありません。てんちょうは がいしゅつちゅうです。'), ('ace', 'なんじに もどりますか。'), ('guide', 'いちじに でかけました。さんじに もどります。')]),
        soal('pengumuman', ['Tulis di papan jadwal', 'Telepon kantor', 'Tanya senior'], ['よていひょう'], 'よていひょうに かいて ください: tulis di papan jadwal.', ask='Kamu dengar ini di apel pagi. Yang mau cuti harus apa?', audio=[('guide', 'らいげつの やすみに ついて おしらせします。'), ('guide', 'ゆうきゅうを とりたい ひとは、きょうの たいきんの まえに よていひょうに かいて ください。')]),
        soal('pesan', ['電車が おくれた', 'ねつが 出て いる', 'バスが 来ない'], ['おくれる'], '電車が おくれて います: keretanya telat.', ask='Ada pesan dari Ace. Kenapa Ace telat?', passage='モチさん、おはようございます。\n電車が おくれて います。\n今日の しゅっきんは 九時半ごろに なります。\nエース'),
        soal('info', ['水曜日', '月曜日', '木曜日'], ['やすみ'], 'エース：水曜日 休み. Hari Rabu dia libur.', ask='Kamu lihat jadwal ini. Ace libur hari apa?', passage='月曜日　エース：はやばん\n火曜日　エース：おそばん\n水曜日　エース：休み\n木曜日　エース：はやばん'),
        soal('info', ['電話を かける', '店に 来る', 'メールを 書く'], ['でんわ'], '七時までに 電話して ください: telepon sebelum pukul 7.', ask='Kamu sakit dan membaca aturan ini. Kamu harus apa?', passage='休む 時は、朝 七時までに 電話して ください。\nメールは 見て いません。'),
    ],
    kucing='miko',
)
