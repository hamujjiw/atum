from jftbuku import Bab, Hari, Kata, Teks, Ungkapan, soal

BAB = Bab(
    11, 'Klinik dan apotek', 'Clinic and pharmacy', 'Di luar: periksa, minum obat, dan jaga badan',
    cando=[114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125],
    bisa=['menjelaskan sakitnya ke dokter', 'mengikuti petunjuk minum obat', 'membaca papan klinik dan label obat'],
    paw=[26, 57, 81, 95],
    hari=[
        Hari('Ke dokter mana', [
            Kata('{内科|ないか}', 'dokter penyakit dalam', 'internal medicine', '{熱|ねつ}が あるので、{内科|ないか}に {行|い}きます。', 'Saya demam, jadi ke dokter penyakit dalam.', 'I have a fever, so I go to internal medicine.'),
            Kata('{歯医者|はいしゃ}', 'dokter gigi', 'dentist', '{来週|らいしゅう} {歯医者|はいしゃ}に {行|い}きます。', 'Minggu depan saya ke dokter gigi.', 'I will go to the dentist next week.'),
            Kata('{検査|けんさ}', 'pemeriksaan', 'medical test', '{朝|あさ} {食|た}べないで、{検査|けんさ}を します。', 'Pemeriksaannya tanpa makan pagi dulu.', 'I have the test without eating breakfast.'),
        ], [
            ('{歯|は}が {痛|いた}いので、【{歯医者|はいしゃ}】に {電話|でんわ}しました。', 'Gigi saya sakit, jadi saya telepon dokter gigi.'),
            ('{病院|びょういん}で {目|め}の 【{検査|けんさ}】を しました。', 'Saya periksa mata di rumah sakit.'),
        ]),
        Hari('Gejala', [
            Kata('{鼻水|はなみず}', 'ingus', 'runny nose', '{昨日|きのう}から {鼻水|はなみず}が {出|で}ます。', 'Dari kemarin hidung saya berair.', 'I have had a runny nose since yesterday.'),
            Kata('{腰|こし}', 'pinggang', 'lower back', '{重|おも}い {物|もの}を {持|も}って、{腰|こし}が {痛|いた}いです。', 'Pinggang saya sakit karena angkat barang berat.', 'My lower back hurts from carrying heavy things.'),
            Kata('{入院|にゅういん}', 'rawat inap', 'being in hospital', '{父|ちち}が {一週間|いっしゅうかん} {入院|にゅういん}しました。', 'Ayah dirawat di rumah sakit seminggu.', 'My father was in hospital for a week.'),
        ], [
            ('{転|ころ}んで、【{腰|こし}】が {痛|いた}く なりました。', 'Saya jatuh dan pinggang jadi sakit.'),
            ('かぜで 【{鼻水|はなみず}】が {止|と}まりません。', 'Karena flu, hidung saya terus berair.'),
        ]),
        Hari('Kapan minum obat', [
            Kata('{食前|しょくぜん}', 'sebelum makan', 'before meals', 'この {薬|くすり}は {食前|しょくぜん}に {飲|の}みます。', 'Obat ini diminum sebelum makan.', 'Take this medicine before meals.'),
            Kata('{食後|しょくご}', 'sesudah makan', 'after meals', '{食後|しょくご}に お{茶|ちゃ}を {飲|の}みます。', 'Sesudah makan saya minum teh.', 'I drink tea after meals.'),
            Kata('{錠|じょう}', 'butir obat', 'tablet', '{一日|いちにち} {三回|さんかい}、{二錠|にじょう}です。', 'Sehari tiga kali, dua butir.', 'Three times a day, two tablets.'),
        ], [
            ('ご{飯|はん}を {食|た}べてから、 【{食後|しょくご}】に {飲|の}んで ください。', 'Diminum sesudah makan nasi.'),
            ('{朝|あさ}と {夜|よる}に {一|いち}【{錠|じょう}】{飲|の}みます。', 'Diminum satu butir pagi dan malam.'),
        ]),
        Hari('Obat dan jaga badan', [
            Kata('{飲|の}み{薬|ぐすり}', 'obat minum', 'oral medicine', '{飲|の}み{薬|ぐすり}を {三日分|みっかぶん} もらいました。', 'Saya dapat obat minum untuk tiga hari.', 'I got three days of oral medicine.'),
            Kata('{塗|ぬ}る', 'mengoles', 'to apply', '{腰|こし}に {薬|くすり}を {塗|ぬ}ります。', 'Saya oleskan obat di pinggang.', 'I apply medicine to my lower back.'),
            Kata('うがい', 'berkumur', 'gargling', '{帰|かえ}ったら、うがいを しましょう。', 'Kalau sudah pulang, ayo berkumur.', 'Let\'s gargle when we get home.'),
        ], [
            ('{手|て}に けがを したので、{薬|くすり}を 【{塗|ぬ}る】ように {言|い}われました。', 'Tangan saya luka, jadi disuruh mengoles obat.'),
            ('{手|て}を {洗|あら}って、【うがい】を します。', 'Saya cuci tangan dan berkumur.'),
        ]),
    ],
    ungkapan=[
        Ungkapan('{昨日|きのう}から のどが {痛|いた}いです。', 'Dari kemarin tenggorokan saya sakit.', 'I have had a sore throat since yesterday.', 'Sebut sejak kapan dulu, lalu bagian yang sakit.'),
        Ungkapan('ここが いちばん {痛|いた}いです。', 'Di sini yang paling sakit.', 'It hurts most here.', 'Sambil menunjuk bagian badannya.'),
        Ungkapan('{今|いま} {飲|の}んで いる {薬|くすり}は ありません。', 'Sekarang tidak sedang minum obat.', 'I am not taking any medicine now.', 'Jawaban untuk pertanyaan yang hampir selalu muncul.'),
        Ungkapan('この {薬|くすり}は いつ {飲|の}みますか。', 'Obat ini diminum kapan?', 'When do I take this medicine?', 'Tanyakan di apotek sebelum pulang.'),
    ],
    dialog={
        'judul': 'Di ruang periksa', 'konteks': 'Mochi berobat ke klinik. Atum dokternya.',
        'baris': [
            ('atum', 'どう しましたか。', 'Kenapa?', 'What seems to be the problem?'),
            ('mochi', '{昨日|きのう}から {熱|ねつ}が あって、{鼻水|はなみず}も {出|で}ます。', 'Dari kemarin demam dan hidung berair.', 'I have had a fever and a runny nose since yesterday.'),
            ('atum', '{口|くち}を {開|あ}けて ください。のどが {赤|あか}いですね。', 'Tolong buka mulut. Tenggorokannya merah, ya.', 'Please open your mouth. Your throat is red.'),
            ('mochi', '{入院|にゅういん}しなくても いいですか。', 'Tidak perlu dirawat di sini?', 'Do I have to stay in hospital?'),
            ('atum', 'だいじょうぶです。{飲|の}み{薬|ぐすり}を {食後|しょくご}に {飲|の}んで ください。', 'Tidak apa-apa. Minum obatnya sesudah makan.', 'You are fine. Take this medicine after meals.'),
            ('mochi', 'わかりました。{有給|ゆうきゅう}を {取|と}って、ゆっくり {休|やす}みます。', 'Baik. Saya ambil cuti dan istirahat.', 'I see. I will take a day off and rest.'),
        ],
        'tanya': [
            ('Mochi sakit sejak kemarin.', True, '{昨日|きのう}から.'),
            ('Mochi harus dirawat di rumah sakit.', False, 'Dokter bilang だいじょうぶです.'),
            ('Obatnya diminum sebelum makan.', False, '{食後|しょくご}: sesudah makan.'),
        ],
    },
    teks=[
        Teks('memo', 'Kantong obat Mochi.', '{飲|の}み{薬|ぐすり}', [
            'モチ {様|さま}', '{一日|いちにち} {三回|さんかい} {食後|しょくご} {二錠|にじょう}', '{五日分|いつかぶん}', '{飲|の}んだ {後|あと}は、{車|くるま}を {運転|うんてん}しないで ください。',
        ], [('Sekali minum berapa butir, dan kapan?', 'Dua butir ({二錠|にじょう}), sesudah makan ({食後|しょくご})'), ('Sesudah minum obat, apa yang tidak boleh?', 'Menyetir mobil ({車|くるま}の {運転|うんてん})')],
            '{五日分|いつかぶん} artinya untuk lima hari.'),
        Teks('papan', 'Papan di depan klinik.', 'ねこ {病院|びょういん}（{内科|ないか}）', [
            ('{午前|ごぜん}', '{九時|くじ}から {十二時|じゅうにじ}'),
            ('{午後|ごご}', '{三時|さんじ}から {六時|ろくじ}'),
            ('{休|やす}み', '{木曜日|もくようび}と {日曜日|にちようび}'),
            '{初|はじ}めての {方|かた}は {保険証|ほけんしょう}を お{持|も}ちください。',
        ], [('Pukul 2 siang bisa periksa?', 'Tidak, sore baru mulai pukul 3 ({三時|さんじ})'), ('Kalau baru pertama datang, bawa apa?', 'Kartu asuransi ({保険証|ほけんしょう})')]),
    ],
    giliran=('Tulis untuk dokter: apa yang sakit, sejak kapan, dan obat yang sedang diminum.', '{三日前|みっかまえ}から {腰|こし}が {痛|いた}いです。{熱|ねつ}は ありません。{薬|くすり}は {飲|の}んで いません。', 'Dari tiga hari lalu pinggang sakit. Tidak demam. Tidak minum obat.'),
    soal=[
        soal('konteks', ['うがい', 'かいわ', 'まどり'], ['うがい'], 'Sesudah pulang, cuci tangan lalu うがい (berkumur).', text='うちに 帰ったら、手を 洗って、（　）を しましょう。'),
        soal('baca', ['くすり', 'くるま', 'くだもの'], ['くすり'], '薬 dibaca くすり (obat).', text='しょくごに 薬を 飲んで ください。', mark='薬'),
        soal('kanjiPas', ['痛い', '強い', '軽い'], ['いたい'], 'こし sakit, jadi 痛い.', text='重い 荷物を 持ったので、こしが（　）です。'),
        soal('pilih', ['ほうが', 'ように', 'ことが', 'までに'], ['やすむ'], '～た ほうが いいです dipakai untuk memberi saran.', ask='Mochi demam. Pilih yang masuk ke kurung.', passage='モチ：ねつが あります。\nミコ：じゃあ、早く 帰った（　）\n　　　いいですよ。'),
        soal('pilih', ['から', 'まで', 'ごろ', 'だけ'], ['いつ'], 'Sakitnya mulai kemarin dan masih terasa, jadi きのうから.', ask='Dokter bertanya ke Mochi. Pilih yang masuk ke kurung.', passage='アトム：いつ（　）痛いですか。\nモチ：おとといからです。'),
        soal('ungkapan', ['おだいじに', 'おじゃまします', 'おかげさまで'], ['おだいじに'], 'Ucapan untuk orang sakit: おだいじに (semoga cepat sembuh).', ask='Mochi selesai periksa dan mau pulang.', passage='モチ：ありがとうございました。\nアトム：（　）。'),
        soal('obrolan', ['Gigi', 'Pinggang', 'Perut'], ['はいしゃ'], 'Ace mau ke はいしゃ karena giginya sakit. こし sudah sembuh.', ask='Miko bertanya kabar Ace. Sekarang yang sakit apa?', audio=[('miko', 'エースさん、まだ こしが いたいですか。'), ('ace', 'もう だいじょうぶです。でも、きのうから はが いたいです。'), ('miko', 'じゃあ、はいしゃに いった ほうが いいですよ。')]),
        soal('layanan', ['Sebelum makan', 'Sesudah makan', 'Sebelum tidur'], ['しょくぜん'], 'しょくぜんに のんで ください: sebelum makan.', ask='Ace mengambil obat di apotek. Obatnya diminum kapan?', audio=[('guide', 'いちにち にかい、いちじょうです。'), ('ace', 'しょくごですか。'), ('guide', 'いいえ、しょくぜんに のんで ください。')]),
        soal('pengumuman', ['Hari Kamis', 'Hari Jumat', 'Hari Sabtu'], ['ないか'], 'もくようびの ないかは おやすみ: Kamis tutup.', ask='Kamu dengar ini di rumah sakit. Kapan dokter penyakit dalam libur?', audio=[('guide', 'ないかの まどぐちから おしらせです。'), ('guide', 'こんしゅう もくようびの ないかは おやすみです。'), ('guide', 'きんようびは ごぜんだけです。')]),
        soal('pesan', ['けんさを する', 'くすりを ぬる', '車で 来る'], ['けんさ'], 'けんさを します: besok ada pemeriksaan, jadi belum boleh sarapan.', ask='Ada pesan dari rumah sakit. Besok Mochi ke sana untuk apa?', passage='モチさま\nあした 九時に けんさを します。\nしょくぜんの けんさですから、\n朝は 食べないで ください。\nにゅういんは しなくても いいです。'),
        soal('info', ['二かい', '三かい', '四かい'], ['じょう'], '朝、昼、夜 berarti tiga kali.', ask='Kamu baca kantong obat. Sehari diminum berapa kali?', passage='のみぐすり　四日\n朝、昼、夜　二じょう\nしょくごに 飲んで ください。'),
        soal('info', ['こし', '目', '口'], ['ぬる'], '目や 口には ぬらないで ください: bukan untuk mata dan mulut.', ask='Kamu baca label obat oles. Boleh dioles di mana?', passage='一日 二かい ぬって ください。\n目や 口には ぬらないで ください。\nはなみずの くすりでは ありません。'),
    ],
    kucing='mochi',
)
