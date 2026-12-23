from jftbuku import Bab, Hari, Kata, Teks, Ungkapan, soal

BAB = Bab(
    4, 'Aman di tempat kerja', 'Staying safe at work', 'Kerja: papan larangan, kecelakaan kecil, dan lapor',
    cando=[324, 346, 349, 374, 375, 381],
    bisa=['membaca papan larangan dan bahaya', 'lapor kalau ada mesin rusak atau orang luka', 'mengikuti petunjuk waktu latihan darurat'],
    paw=[32, 38, 59, 88],
    hari=[
        Hari('Pelindung badan', [
            Kata('ヘルメット', 'helm', 'helmet', '{工場|こうじょう}では ヘルメットを かぶります。', 'Di pabrik kita memakai helm.', 'We wear helmets in the factory.'),
            Kata('{手袋|てぶくろ}', 'sarung tangan', 'gloves', '{手袋|てぶくろ}を して、{部品|ぶひん}を {持|も}ちます。', 'Saya pegang komponen pakai sarung tangan.', 'I hold the parts with gloves on.'),
            Kata('マスク', 'masker', 'mask', 'マスクを つけて ください。', 'Tolong pakai masker.', 'Please wear a mask.'),
        ], [
            ('{寒|さむ}いので、{手|て}に 【{手袋|てぶくろ}】を します。', 'Karena dingin, saya pakai sarung tangan.'),
            ('{頭|あたま}を {守|まも}るために、【ヘルメット】を かぶって ください。', 'Tolong pakai helm untuk melindungi kepala.'),
        ]),
        Hari('Kecelakaan kecil', [
            Kata('{滑|すべ}る', 'licin, terpeleset', 'to slip', '{雨|あめ}の {日|ひ}は {道|みち}が {滑|すべ}ります。', 'Waktu hujan jalannya licin.', 'The road is slippery on rainy days.'),
            Kata('{転|ころ}ぶ', 'jatuh', 'to fall over', '{階段|かいだん}で {転|ころ}びました。', 'Saya jatuh di tangga.', 'I fell on the stairs.'),
            Kata('けが', 'luka', 'injury', '{手|て}に けがを しました。', 'Tangan saya luka.', 'I hurt my hand.'),
        ], [
            ('{転|ころ}んで、{足|あし}に 【けが】を しました。', 'Saya jatuh dan kaki saya luka.'),
            ('{階段|かいだん}が ぬれて いると、【{滑|すべ}る】ことが あります。', 'Kalau tangganya basah, bisa licin.'),
        ]),
        Hari('Papan di dinding', [
            Kata('{立入禁止|たちいりきんし}', 'dilarang masuk', 'no entry', 'ここから {先|さき}は {立入禁止|たちいりきんし}です。', 'Dari sini dilarang masuk.', 'No entry beyond this point.'),
            Kata('{非常口|ひじょうぐち}', 'pintu darurat', 'emergency exit', '{非常口|ひじょうぐち}の {前|まえ}に {物|もの}を {置|お}かないで ください。', 'Jangan taruh barang di depan pintu darurat.', 'Please don\'t put things in front of the emergency exit.'),
            Kata('{消火器|しょうかき}', 'alat pemadam api', 'fire extinguisher', '{消火器|しょうかき}は {棚|たな}の {横|よこ}に あります。', 'Alat pemadam ada di samping rak.', 'The fire extinguisher is beside the shelf.'),
        ], [
            ('{火事|かじ}の {時|とき}は 【{非常口|ひじょうぐち}】から {逃|に}げます。', 'Kalau kebakaran, keluar lewat pintu darurat.'),
            ('{小|ちい}さい {火|ひ}は 【{消火器|しょうかき}】で {消|け}します。', 'Api kecil dipadamkan dengan alat pemadam.'),
        ]),
        Hari('Mesin bermasalah', [
            Kata('{電源|でんげん}', 'daya listrik', 'power', '{機械|きかい}の {電源|でんげん}を {切|き}ります。', 'Saya matikan listrik mesinnya.', 'I turn off the machine\'s power.'),
            Kata('{止|と}める', 'menghentikan', 'to stop something', '{赤|あか}い ボタンを {押|お}して、{機械|きかい}を {止|と}めます。', 'Tekan tombol merah untuk menghentikan mesin.', 'Press the red button to stop the machine.'),
            Kata('{報告|ほうこく}', 'laporan', 'report', 'すぐ {先輩|せんぱい}に {報告|ほうこく}して ください。', 'Segera lapor ke senior.', 'Please report to your senior right away.'),
        ], [
            ('{変|へん}な {音|おと}が したら、{機械|きかい}を 【{止|と}める】ことに なって います。', 'Aturannya, kalau ada bunyi aneh, mesin dihentikan.'),
            ('けがを した {時|とき}は、{事務所|じむしょ}に 【{報告|ほうこく}】します。', 'Kalau terluka, saya lapor ke kantor.'),
        ]),
    ],
    ungkapan=[
        Ungkapan('{機械|きかい}の {音|おと}が {変|へん}です。', 'Bunyi mesinnya aneh.', 'The machine sounds strange.', 'Lapor apa yang kamu lihat atau dengar, singkat saja.'),
        Ungkapan('{気分|きぶん}が {悪|わる}いので、{座|すわ}っても いいですか。', 'Saya tidak enak badan, boleh duduk?', 'I feel sick. May I sit down?', 'Alasan dulu, baru minta izin.'),
        Ungkapan('{触|さわ}らないで ください。', 'Tolong jangan disentuh.', 'Please don\'t touch it.', 'Mengingatkan orang lain waktu ada bahaya.'),
        Ungkapan('{気|き}を つけます。', 'Saya akan hati-hati.', 'I will be careful.', 'Jawaban waktu kamu diingatkan.'),
    ],
    dialog={
        'judul': 'Bunyinya aneh', 'konteks': 'Ace sedang memakai mesin di pabrik, lalu memanggil Miko.',
        'baris': [
            ('ace', 'ミコさん、{機械|きかい}の {音|おと}が {変|へん}です。', 'Miko, bunyi mesinnya aneh.', 'Miko, the machine sounds strange.'),
            ('miko', '{危|あぶ}ないから、{触|さわ}らないで ください。{電源|でんげん}を {切|き}りましょう。', 'Bahaya, jangan disentuh. Kita matikan listriknya.', 'It\'s dangerous, so don\'t touch it. Let\'s turn off the power.'),
            ('ace', 'はい。あ、{下|した}が ぬれて います。', 'Baik. Ah, bawahnya basah.', 'OK. Oh, the floor is wet.'),
            ('miko', '{滑|すべ}って {転|ころ}ばないように、{気|き}を つけて。けがは ありませんか。', 'Hati-hati jangan sampai terpeleset dan jatuh. Tidak ada yang luka?', 'Be careful not to slip and fall. Are you hurt?'),
            ('ace', 'だいじょうぶです。{店長|てんちょう}に {報告|ほうこく}しますか。', 'Tidak apa-apa. Kita lapor ke kepala?', 'I\'m fine. Shall we report to the manager?'),
            ('miko', 'ええ。{私|わたし}が {電話|でんわ}します。', 'Iya. Saya yang telepon.', 'Yes. I will call.'),
        ],
        'tanya': [
            ('Miko menyuruh Ace menyentuh mesinnya.', False, '{触|さわ}らないで ください: jangan disentuh.'),
            ('Lantai di bawah mesin basah.', True, '{下|した}が ぬれて います.'),
            ('Ace terluka karena jatuh.', False, 'Ace menjawab だいじょうぶです.'),
        ],
    },
    teks=[
        Teks('papan', 'Papan di pintu masuk pabrik.', '{安全|あんぜん}の ルール', [
            '{一|いち}、ヘルメットと {手袋|てぶくろ}を つける。', '{二|に}、{食|た}べ{物|もの}を {持|も}って {入|はい}らない。', '{三|さん}、{非常口|ひじょうぐち}の {前|まえ}に {物|もの}を {置|お}かない。', '{四|よん}、{赤|あか}い ドアの {中|なか}は {立入禁止|たちいりきんし}。',
        ], [('Apa saja yang harus dipakai?', 'Helm dan sarung tangan (ヘルメットと {手袋|てぶくろ})'), ('Ruangan mana yang tidak boleh dimasuki?', 'Di balik pintu merah ({赤|あか}い ドアの {中|なか})')],
            'Aturan di papan sering memakai bentuk kamus ({置|お}かない), artinya sama dengan {置|お}かないで ください.'),
        Teks('memo', 'Kertas yang ditempel di mesin.', '{使|つか}わないで ください', [
            '{今|いま} {故障中|こしょうちゅう}です。{電源|でんげん}を {入|い}れないで ください。', '{木曜日|もくようび}に {部品|ぶひん}を {取|と}り{替|か}えます。', '{担当|たんとう}：モチ',
        ], [('Kenapa mesinnya tidak boleh dipakai?', 'Sedang rusak ({故障中|こしょうちゅう})'), ('Hari Kamis apa yang dilakukan?', 'Komponennya diganti ({部品|ぶひん}を {取|と}り{替|か}える)')]),
    ],
    giliran=('Tulis laporan singkat: ada orang yang jatuh di tempat kerjamu.', '{階段|かいだん}で エースさんが {滑|すべ}って {転|ころ}びました。{足|あし}に けがを しました。', 'Ace terpeleset dan jatuh di tangga. Kakinya luka.'),
    soal=[
        soal('konteks', ['すべる', 'とめる', 'つける'], ['すべる'], 'Jalan bersalju itu licin, jadi すべる.', text='雪の 日は 道が（　）ので、気を つけて ください。'),
        soal('baca', ['あぶない', 'あふない', 'あむない'], ['あぶない'], '危ない dibaca あぶない, artinya berbahaya.', text='ここは 危ないですから、入らないで ください。', mark='危ない'),
        soal('kanjiPas', ['消して', '残して', '洗って'], ['けす'], 'Api dipadamkan dengan しょうかき, jadi 消して.', text='しょうかきで 火を（　）ください。'),
        soal('pilih', ['ように', 'ために', 'ながら', 'ところ'], ['ころぶ'], '～ない ように artinya supaya tidak. Supaya tidak jatuh.', ask='Tangganya basah. Pilih yang masuk ke kurung.', passage='ミコ：ころばない（　）、ゆっくり 歩いて ください。\nエース：はい。'),
        soal('pilih', ['切って', '切った', '切る', '切り'], ['でんげん'], '～てから artinya sesudah. Listrik dimatikan dulu, baru dibersihkan.', ask='Cara membersihkan mesin. Pilih yang masuk ke kurung.', passage='ミコ：でんげんを（　）から、\n　　　そうじして ください。'),
        soal('ungkapan', ['気を つけます', '気に 入りました', 'おだいじに'], ['きをつける'], 'Diingatkan orang, jawabnya 気を つけます (saya akan hati-hati).', ask='Miko mengingatkan Ace. Ace menjawab apa?', passage='ミコ：ヘルメットを わすれないで くださいね。\nエース：すみません。（　）。'),
        soal('obrolan', ['Tangan', 'Kaki', 'Kepala'], ['けが'], 'てに けがを しました: tangannya yang luka. Kakinya tidak apa-apa.', ask='Ace jatuh di tempat kerja. Yang luka bagian mana?', audio=[('miko', 'エースさん、どう しましたか。'), ('ace', 'かいだんで ころびました。'), ('miko', 'あしは いたくないですか。'), ('ace', 'あしは だいじょうぶです。でも、てに けがを しました。')]),
        soal('layanan', ['Tombol merah', 'Tombol biru', 'Tombol putih'], ['とめる'], 'とめる ときは あかい ボタン: menghentikan pakai tombol merah.', ask='Senior menjelaskan mesin. Untuk menghentikan, tekan yang mana?', audio=[('mochi', 'この あおい ボタンを おすと、きかいが うごきます。'), ('ace', 'とめる ときは どう しますか。'), ('mochi', 'あかい ボタンを おして ください。')]),
        soal('pengumuman', ['Pintu darurat', 'Lift', 'Pintu masuk'], ['ひじょうぐち'], 'ひじょうぐちから でて ください. エレベーター tidak boleh dipakai.', ask='Kamu dengar ini waktu latihan. Keluar lewat mana?', audio=[('guide', 'これから くんれんを はじめます。'), ('guide', 'エレベーターは つかわないで ください。'), ('guide', 'ひじょうぐちから ゆっくり でて ください。')]),
        soal('pesan', ['使っては いけない', '洗っては いけない', '開けては いけない'], ['こしょう'], '使わないで ください: tidak boleh dipakai.', ask='Ada kertas di mesin fotokopi. Artinya apa?', passage='こしょうして います。\n使わないで ください。\nわからない 時は じむしょへ。'),
        soal('info', ['入っては いけない', '早く 入る', '走っては いけない'], ['きんし'], 'たちいりきんし artinya dilarang masuk.', ask='Kamu lihat papan ini di depan pintu. Artinya apa?', passage='たちいりきんし\nここから 先は 危ないです。'),
        soal('info', ['マスク', 'てぶくろ', 'ヘルメット'], ['マスク'], 'マスクを つけて ください: yang dipakai masker.', ask='Kamu masuk ke ruang ini. Yang harus dipakai apa?', passage='食べ物を 作る 所です。\n手を 洗って、マスクを つけて ください。'),
    ],
    kucing='miko',
)
