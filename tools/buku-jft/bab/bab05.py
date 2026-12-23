from jftbuku import Bab, Hari, Kata, Teks, Ungkapan, soal

BAB = Bab(
    5, 'Pesan dan laporan', 'Messages and reports', 'Kerja: membalas pesan, telepon, dan laporan harian',
    cando=[345, 353, 356, 357, 368, 377, 379],
    bisa=['membaca dan membalas pesan kerja', 'menerima telepon untuk orang lain', 'menulis laporan harian pendek'],
    paw=[47, 77, 69, 75],
    hari=[
        Hari('Pesan di HP', [
            Kata('{返事|へんじ}', 'balasan', 'reply', 'メールの {返事|へんじ}を {書|か}きます。', 'Saya menulis balasan email.', 'I write a reply to the email.'),
            Kata('メッセージ', 'pesan', 'message', '{店長|てんちょう}から メッセージが {来|き}ました。', 'Ada pesan masuk dari kepala toko.', 'A message came from the manager.'),
            Kata('{了解|りょうかい}', 'oke, paham', 'understood', '{明日|あした} {九時|くじ}ですね。{了解|りょうかい}しました。', 'Besok pukul 9, ya. Oke, paham.', 'Tomorrow at 9. Understood.'),
        ], [
            ('ミコさんに 【メッセージ】を {送|おく}りました。', 'Saya kirim pesan ke Miko.'),
            ('{早|はや}く 【{返事|へんじ}】を ください。', 'Tolong cepat dibalas.'),
        ]),
        Hari('Rapat dan perubahan', [
            Kata('{打|う}ち{合|あ}わせ', 'rapat kecil', 'meeting', '{十時|じゅうじ}から {打|う}ち{合|あ}わせが あります。', 'Ada rapat kecil mulai pukul 10.', 'There is a meeting from 10.'),
            Kata('{変更|へんこう}', 'perubahan', 'change', '{時間|じかん}を {変更|へんこう}しても いいですか。', 'Boleh waktunya diubah?', 'May I change the time?'),
            Kata('{急|いそ}ぎ', 'mendesak', 'urgent', 'これは {急|いそ}ぎの {仕事|しごと}です。', 'Ini pekerjaan yang mendesak.', 'This is an urgent job.'),
        ], [
            ('{会議|かいぎ}は {二時|にじ}から {三時|さんじ}に 【{変更|へんこう}】に なりました。', 'Rapatnya berubah dari pukul 2 jadi pukul 3.'),
            ('【{急|いそ}ぎ】なので、{今日|きょう}までに お{願|ねが}いします。', 'Ini mendesak, tolong selesai hari ini.'),
        ]),
        Hari('Kertas dan laporan', [
            Kata('{書類|しょるい}', 'dokumen', 'document', '{書類|しょるい}に {名前|なまえ}を {書|か}きます。', 'Saya tulis nama di dokumen.', 'I write my name on the document.'),
            Kata('{提出|ていしゅつ}', 'menyerahkan', 'handing in', '{金曜日|きんようび}までに {書類|しょるい}を {提出|ていしゅつ}します。', 'Saya serahkan dokumennya sebelum Jumat.', 'I will hand in the document by Friday.'),
            Kata('{日報|にっぽう}', 'laporan harian', 'daily report', '{退勤|たいきん}の {前|まえ}に {日報|にっぽう}を {書|か}きます。', 'Sebelum pulang saya menulis laporan harian.', 'I write a daily report before leaving work.'),
        ], [
            ('{今日|きょう}した {仕事|しごと}を 【{日報|にっぽう}】に {書|か}いて ください。', 'Tulis pekerjaan hari ini di laporan harian.'),
            ('{有給|ゆうきゅう}の {書類|しょるい}は {事務所|じむしょ}に 【{提出|ていしゅつ}】して ください。', 'Dokumen cuti tolong diserahkan ke kantor.'),
        ]),
        Hari('Telepon', [
            Kata('{内線|ないせん}', 'telepon antarruang', 'extension', '{倉庫|そうこ}の {内線|ないせん}は {五番|ごばん}です。', 'Telepon ruang gudang nomor 5.', 'The warehouse extension is number 5.'),
            Kata('{留守番電話|るすばんでんわ}', 'pesan suara', 'voicemail', '{留守番電話|るすばんでんわ}に メッセージが あります。', 'Ada pesan di pesan suara.', 'There is a message on the voicemail.'),
            Kata('{件名|けんめい}', 'judul email', 'subject line', 'メールの {件名|けんめい}を {書|か}いて ください。', 'Tolong tulis judul emailnya.', 'Please write the subject of the email.'),
        ], [
            ('だれも {電話|でんわ}に {出|で}ないので、【{留守番電話|るすばんでんわ}】に {話|はな}しました。', 'Tidak ada yang mengangkat, jadi saya bicara di pesan suara.'),
            ('【{件名|けんめい}】に「{変更|へんこう}」と {書|か}いて ありました。', 'Di judulnya tertulis "perubahan".'),
        ]),
    ],
    ungkapan=[
        Ungkapan('{少々|しょうしょう} お{待|ま}ちください。', 'Mohon tunggu sebentar.', 'One moment, please.', 'Dipakai di telepon sebelum memanggil orangnya.'),
        Ungkapan('ミコさんに お{伝|つた}えください。', 'Tolong sampaikan ke Miko.', 'Please tell Miko.', 'Titip pesan lewat orang lain.'),
        Ungkapan('{九時|くじ}に {来|く}ると {言|い}って いました。', 'Katanya datang pukul 9.', 'She said she would come at 9.', 'Meneruskan kata orang: ～と {言|い}って いました.'),
        Ungkapan('お{電話|でんわ} ありがとうございます。', 'Terima kasih sudah menelepon.', 'Thank you for calling.', 'Kalimat pertama waktu mengangkat telepon toko.'),
    ],
    dialog={
        'judul': 'Titip pesan', 'konteks': 'Ace mengangkat telepon kantor. Yang menelepon mencari Mochi.',
        'baris': [
            ('ace', 'お{電話|でんわ} ありがとうございます。{事務所|じむしょ}の エースです。', 'Terima kasih sudah menelepon. Saya Ace dari kantor.', 'Thank you for calling. This is Ace at the office.'),
            ('miko', '{倉庫|そうこ}の ミコです。モチさんは いますか。', 'Ini Miko dari gudang. Mochi ada?', 'This is Miko at the warehouse. Is Mochi there?'),
            ('ace', 'すみません、{打|う}ち{合|あ}わせ{中|ちゅう}です。{三時|さんじ}に {終|お}わります。', 'Maaf, sedang rapat. Selesainya pukul 3.', 'Sorry, Mochi is in a meeting. It ends at 3.'),
            ('miko', 'じゃあ、{部品|ぶひん}が {足|た}りないと お{伝|つた}えください。{急|いそ}ぎです。', 'Kalau begitu, tolong sampaikan komponennya kurang. Ini mendesak.', 'Then please tell Mochi that we are short of parts. It is urgent.'),
            ('ace', '{了解|りょうかい}しました。{紙|かみ}に {書|か}いて おきます。', 'Oke, paham. Saya tulis di kertas.', 'Understood. I will write it down.'),
            ('miko', 'お{願|ねが}いします。{内線|ないせん}は {五番|ごばん}です。', 'Tolong, ya. Nomor teleponnya 5.', 'Please do. My extension is number 5.'),
        ],
        'tanya': [
            ('Mochi sedang keluar kantor.', False, '{打|う}ち{合|あ}わせ{中|ちゅう}, sedang rapat.'),
            ('Pesan Miko mendesak.', True, '{急|いそ}ぎです.'),
            ('Ace menulis pesannya di kertas.', True, '{紙|かみ}に {書|か}いて おきます.'),
        ],
    },
    teks=[
        Teks('pesan', 'Email dari Miko.', '{件名|けんめい}：{打|う}ち{合|あ}わせの {時間|じかん} {変更|へんこう}', [
            'みなさん、お{疲|つか}れさまです。', '{明日|あした}の {打|う}ち{合|あ}わせは {十時|じゅうじ}では なく、{十一時|じゅういちじ}からです。', '{場所|ばしょ}は {同|おな}じです。', '{来|こ}られない {人|ひと}は、{今日|きょう} {返事|へんじ}を ください。', 'ミコ',
        ], [('Rapatnya jadi pukul berapa?', 'Pukul 11 ({十一時|じゅういちじ})'), ('Siapa yang harus membalas?', 'Yang tidak bisa datang ({来|こ}られない {人|ひと})')],
            'Ada dua jam di pesan ini. Yang berlaku yang sesudah では なく.'),
        Teks('formulir', 'Laporan harian Ace.', '{日報|にっぽう}', [
            ('{名前|なまえ}', 'エース'),
            ('{午前|ごぜん}', '{箱|はこ}を {数|かぞ}えた'),
            ('{午後|ごご}', '{棚|たな}を {組|く}み{立|た}てた'),
            ('{問題|もんだい}', '{台車|だいしゃ}が {一|ひと}つ こわれた'),
        ], [('Sore hari Ace mengerjakan apa?', 'Merakit rak ({棚|たな}を {組|く}み{立|た}てた)'), ('Apa masalahnya hari ini?', 'Satu troli rusak ({台車|だいしゃ})')],
            'Laporan harian ditulis singkat memakai bentuk た.'),
    ],
    giliran=('Tulis laporan harian: apa yang kamu kerjakan pagi dan sore ini, dan ada masalah atau tidak.', '{午前|ごぜん}は {書類|しょるい}を コピーした。{午後|ごご}は {荷物|にもつ}を {運|はこ}んだ。{問題|もんだい}は なかった。', 'Pagi memfotokopi dokumen. Sore membawa barang. Tidak ada masalah.'),
    soal=[
        soal('konteks', ['へんじ', 'つごう', 'でんわ'], ['へんじ'], 'メールの へんじ artinya balasan email.', text='メールを 読んだら、早く（　）を 書いて ください。'),
        soal('baca', ['いって', 'はなして', 'おくって'], ['いう'], '言って dibaca いって, dari いう (berkata).', text='店長は 三時に 来ると 言って いました。', mark='言って'),
        soal('kanjiPas', ['伝えて', '借りて', '始めて'], ['つたえる'], 'Titip pesan memakai 伝える (menyampaikan).', text='この 話を ミコさんに（　）ください。'),
        soal('pilih', ['と', 'を', 'が', 'に'], ['いう'], 'Isi kata orang ditandai と sebelum 言って いました.', ask='Ace menyampaikan pesan. Pilih yang masuk ke kurung.', passage='エース：ミコさんは 五時に 来る（　）\n　　　　言って いました。\nモチ：ありがとう。'),
        soal('pilih', ['までに', 'まで', 'から', 'だけ'], ['ていしゅつ'], 'までに untuk batas waktu: paling lambat Jumat. まで artinya terus sampai Jumat.', ask='Miko bicara soal dokumen. Pilih yang masuk ke kurung.', passage='ミコ：しょるいは 金曜日（　）\n　　　ていしゅつして ください。\nエース：りょうかいしました。'),
        soal('ungkapan', ['しょうしょう お待ちください', 'お先に しつれいします', 'おじゃまして います'], ['しょうしょう'], 'Mochi ada, jadi minta penelepon menunggu: しょうしょう お待ちください.', ask='Ace mengangkat telepon. Mochi ada di ruangan.', passage='ミコ：モチさんを おねがいします。\nエース：はい。（　）。'),
        soal('obrolan', ['Pukul 1', 'Pukul 2', 'Pukul 4'], ['へんこう'], 'Awalnya いちじ, lalu diubah: よじに へんこう.', ask='Miko dan Ace bicara soal rapat. Rapatnya jadi pukul berapa?', audio=[('ace', 'きょうの うちあわせは いちじからですね。'), ('miko', 'いいえ、よじに へんこうに なりました。メッセージを みませんでしたか。'), ('ace', 'すみません。いま みます。')]),
        soal('layanan', ['Barangnya sudah sampai', 'Barangnya rusak', 'Barangnya telat'], ['とどく'], 'にもつが まだ とどいて いない dan らいしゅうに なります: barangnya telat.', ask='Kamu dengar pesan suara. Isinya soal apa?', audio=[('guide', 'るすばんでんわです。メッセージを どうぞ。'), ('mochi', 'モチです。にもつは きょう とどきません。'), ('mochi', 'らいしゅうの げつようびに なります。すみません。')]),
        soal('pengumuman', ['Ke kantor', 'Ke gudang', 'Ke kantin'], ['にっぽう'], 'にっぽうは じむしょに ていしゅつ: laporan harian diserahkan ke kantor.', ask='Kamu dengar ini sore hari. Laporan hariannya diserahkan ke mana?', audio=[('guide', 'みなさん、おつかれさまでした。'), ('guide', 'かえる まえに、にっぽうを じむしょに ていしゅつして ください。'), ('guide', 'あしたの ちょうれいは くじからです。')]),
        soal('pesan', ['へんじを 書く', '店に 行く', '休みを 決める'], ['へんじ'], '今日 へんじを ください: diminta membalas hari ini.', ask='Ada pesan dari kepala toko. Ace harus apa hari ini?', passage='エースさん、おつかれさまです。\n土曜日に 仕事が できますか。\n今日 へんじを ください。\nモチ'),
        soal('pesan', ['来られない 人', '来られる 人', '店に いる 人'], ['こられます'], '来られない 人は 電話して ください: yang menelepon hanya yang tidak bisa datang.', ask='Ada pesan soal rapat. Siapa yang harus menelepon?', passage='あしたの うちあわせは 十時からです。\n来られない 人は 電話して ください。'),
        soal('info', ['十五', '十二', '二十'], ['ばんごう'], 'そうこ 十五: nomor gudang 15.', ask='Kamu mau menelepon gudang. Nomor berapa?', passage='ないせんの ばんごう\nじむしょ　十二\nそうこ　　十五\nしょくどう　二十'),
    ],
    kucing='mochi',
)
