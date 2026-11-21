# Naskah obrolan kucing Hiroshima, satu per tahap di unit pertamanya (Keputusan bagian 4, ritme kegiatan). Aturannya
# sama dengan kota1/chats1.py: versi terbuka tugas paw 4 unit itu (Pedoman G5), hanya butir yang sudah diajarkan
# sampai unit itu, kalimatnya diambil dari pelajaran (said) supaya rekamannya ada, tanpa nama kucing di kalimat Jepang.
# Alurnya menyambung dengan cerita (stories2h.py): kucingmu tiba dari Fukuoka dan tinggal sendiri di Hiroshima.
from core import chat, turn

# Tahap Hari-hariku: baru turun dari shinkansen, bertanya di loket informasi.
chat('h-u1', 'stasiun',
     'Shinkansen dari Fukuoka baru tiba di Hiroshima. Kamu mampir ke loket informasi stasiun. {nama} petugasnya.',
     'Your bullet train from Fukuoka just pulled into Hiroshima. You stop by the station information desk. '
     '{nama} works there.', [
         turn('こんにちは。', 'すみません、今何時ですか。', ['九時からです。', 'いいえ、午後です。'],
              'Jam tanganmu belum diganti ke jam Jepang.', "Your watch isn't set to Japan time yet."),
         turn('今午後二時半です。', 'すみません、ぎんこうは何時までですか。', ['今三時です。', 'デパートは十時からです。'],
              'Kamu harus menukar uang di bank hari ini.', 'You need to exchange money at the bank today.',
              typed=True, also=['ぎんこうは何時までですか。']),
         turn('午後三時までです。', 'ぎんこうはどこですか。', ['ぎんこうは何時からですか。', 'はい、八時です。'],
              'Masih sempat, tapi kamu belum tahu letak bank-nya.', "There's still time, but you don't know where the bank is."),
         turn('あちらです。', 'はい、わかりました。ありがとうございます。', ['いいえ、五時までです。', '今四時ですか。'],
              '{nama} menunjuk arah bank.', '{nama} points the way to the bank.', typed=True,
              also=['どうもありがとうございます。']),
     ], them='petugas')

# Tahap Minggu Ini: toko roti dekat apartemen tutup hari apa?
chat('h-u3', 'toko',
     'Kamu menemukan toko roti enak dekat apartemenmu. {nama} penjualnya.',
     'You found a great bakery near your apartment. {nama} runs it.', [
         turn('いらっしゃいませ。', 'すみません、このみせの休みは何曜日ですか。', ['今日は月曜日です。', 'きのうは休みでした。'],
              'Kamu mau sering datang. Kamu ingin tahu hari libur tokonya.',
              "You want to come often. You'd like to know which day the shop is closed."),
         turn('休みは水曜日です。', 'あしたは水曜日ですか。', ['休みは土曜日と日曜日です。', 'はい、ひまです。休みですから。'],
              'Kamu lupa hari ini hari apa.', "You've forgotten what day it is."),
         turn('はい、水曜日です。', 'このみせは何時からですか。', ['きのうは日曜日でした。', '今日はひまじゃないです。'],
              'Besok tutup. Kamu mau datang lagi hari Kamis pagi.',
              "It's closed tomorrow. You want to come back Thursday morning.", typed=True),
         turn('午前十一時からです。', 'どうもありがとうございます。', ['休みは何曜日ですか。', 'いいえ、水曜日です。'],
              'Sekarang kamu tahu jam bukanya.', 'Now you know when it opens.'),
     ], them='celemek')

# Tahap Ayo Pergi: rencana ke Miyajima.
chat('h-u5', 'kantor',
     'Jumat sore di kantor. {nama}, teman kerjamu, bertanya soal rencanamu akhir pekan.',
     'Friday afternoon at the office. {nama}, your coworker, asks about your weekend plans.', [
         turn('しゅうまつはどこへ行きますか。', '土曜日にみやじまへ行きます。', ['うちへ帰ります。', 'きのうデパートへ行きました。'],
              'Hari Sabtu kamu mau ke Miyajima.', "You're going to Miyajima on Saturday.", typed=True),
         turn('だれと行きますか。', '一人で行きます。', ['バスで帰ります。', '土曜日に行きます。'],
              'Kamu pergi sendirian.', "You're going alone."),
         turn('何で行きますか。', 'でんしゃとふねで行きます。', ['ひこうきでインドネシアへ帰ります。', 'あるいて行きます。'],
              'Kamu naik kereta, lalu naik kapal.', "You'll take the train, then the ferry.", typed=True),
         turn('ふねは何時ですか。', 'ふねは九時ですから、八時に駅へ行きます。', ['ふねは十時半です。', '六時に帰ります。'],
              'Kapalnya berangkat jam sembilan.', 'The ferry leaves at nine.'),
         turn('何時ごろ帰りますか。', '午後六時ごろ帰ります。', ['七時に来ます。', 'らいしゅうの月曜日に帰ります。'],
              'Kamu pulang sore, kira-kira jam enam.', "You'll be back in the evening, around six.", typed=True),
     ])

# Tahap Yang Kusuka: mendaftar ke klub memasak.
chat('h-u7', 'sekolah',
     'Kamu datang ke klub memasak di Hiroshima. {nama} ketua klubnya.',
     'You visit a cooking club in Hiroshima. {nama} runs the club.', [
         turn('しゅみは何ですか。', 'しゅみはりょうりです。', ['しゅみはおんがくです。', 'わたしはえいごが下手です。'],
              'Hobimu memasak.', 'Your hobby is cooking.', typed=True),
         turn('どんなりょうりが好きですか。', 'にほんのりょうりが好きです。', ['インドネシアのりょうりはおいしいです。', 'コーヒーがきらいです。'],
              'Kamu paling suka masakan Jepang.', 'You like Japanese food the most.', typed=True),
         turn('にほんごが上手ですね。', 'いいえ、へたです。', ['はい、好きです。', 'アニメのおんがくが好きです。'],
              'Kamu merasa bahasa Jepangmu masih jauh dari lancar.', 'You feel your Japanese still has a long way to go.'),
         turn('どうしてにほんごが好きですか。', 'アニメが好きですから。', ['しごとですから、行きません。', 'たかいですから、ちょっと…。'],
              'Kamu mulai belajar bahasa Jepang karena anime.', 'You started learning Japanese because of anime.',
              typed=True),
         turn('コーヒーは好きですか。', 'コーヒーはあまり好きじゃないです。', ['すしがとても好きです。', 'いぬがきらいですか。'],
              'Klub ini selalu minum kopi. Kamu kurang suka kopi.',
              "The club always drinks coffee. You're not much of a coffee fan."),
     ])

# Tahap Di Sekitarku: kunci hilang sebelum berangkat kerja.
chat('h-u9', 'rumah',
     'Pagi hari. Kamu mau berangkat kerja, tapi kuncimu tidak ada. {nama} teman serumahmu.',
     "It's morning. You're about to leave for work, but your key is gone. {nama} is your housemate.", [
         turn('おはようございます。', 'かぎがありません。', ['かばんの中にさいふがあります。', 'へやにテレビがあります。'],
              'Kamu sudah mencari kuncimu ke mana-mana.', "You've looked everywhere for your key."),
         turn('かぎはかばんの中ですか。', 'いいえ、ありません。', ['はい、いすの下です。', 'トイレは右にあります。'],
              'Tasmu sudah kamu periksa.', "You've already checked your bag."),
         turn('ベッドの上にありませんか。', 'ベッドの下にありました。', ['つくえの上です。', 'へやにねこがいます。'],
              'Kamu memeriksa tempat tidur. Kuncinya ada di bawahnya.', 'You check the bed. The key is under it.'),
         turn('さいふはどこですか。', 'つくえの上です。', ['かぎがありません。', 'ホテルは駅のとなりです。'],
              '{nama} juga mencari dompetnya. Tadi kamu melihatnya di atas meja.',
              '{nama} is looking for their wallet too. You saw it on the desk earlier.', typed=True),
         turn('ありがとう。', 'いってきます。', ['おやすみなさい。', 'いらっしゃいませ。'],
              'Sekarang kamu bisa berangkat.', 'Now you can head out.', typed=True),
     ])

# Tahap Liburan: ditanya soal liburan kemarin.
chat('h-u11', 'kantor',
     'Senin pagi di kantor. {nama}, teman kerjamu, bertanya soal liburanmu kemarin.',
     'Monday morning at the office. {nama}, your coworker, asks about your time off.', [
         turn('みやじまはどうでしたか。', 'みやじまはきれいで、しずかでした。', ['ひろしまのなつはあついです。', 'このこうえんは広いですね。'],
              'Kemarin kamu ke Miyajima. Tempatnya indah dan tenang.',
              'You went to Miyajima. It was beautiful and quiet.', typed=True, also=['みやじまはひろくて、きれいでした。']),
         turn('みやじまの天気はどうでしたか。', '天気はよかったです。', ['きのうは雨でした。', 'あしたは雨ですか。'],
              'Cuacanya cerah sepanjang hari.', 'The weather was nice all day.', typed=True, also=['雨じゃなかったです。']),
         turn('みやじまはさむかったですか。', 'いいえ、さむくなかったです。', ['ふゆはなつよりさむいです。', '今日はあついですね。'],
              'Udaranya tidak dingin.', "It wasn't cold."),
         turn('なつとふゆとどちらが好きですか。', 'ふゆのほうが好きです。', ['すしがいちばん好きです。', 'でんしゃのほうがはやいです。'],
              'Kamu lebih suka musim dingin.', 'You prefer winter.', typed=True, also=['ふゆが好きです。']),
         turn('でんしゃとバスとどちらがはやいですか。', 'でんしゃのほうがはやいです。',
              ['ふゆのほうが好きです。', 'このみせはデパートよりやすいです。'],
              '{nama} juga mau ke Miyajima. Kereta lebih cepat daripada bus.',
              '{nama} wants to go to Miyajima too. The train is faster than the bus.'),
     ])

# Tahap Minta Tolong: di meja depan hotel.
chat('h-u13', 'kantor',
     'Ibumu datang dari Indonesia. Kamu mengurus kamar hotelnya di meja depan. {nama} petugas hotel.',
     "Your mom is visiting from Indonesia. You're checking her in at the hotel front desk. {nama} works there.", [
         turn('いらっしゃいませ。', 'すみません、ちょっとまってください。', ['どうぞ、食べてください。', 'もう帰ってください。'],
              'Kertas pesanan kamarnya masih kamu cari di tas.', "You're still digging through your bag for the booking slip."),
         turn('なまえを書いてください。', 'もういちど言ってください。', ['毎朝新聞を読みます。', 'にもつはわたしがもちます。'],
              '{nama} bicara cepat sekali.', '{nama} talks really fast.', typed=True,
              also=['ゆっくり話してください。']),
         turn('ここに書いてください。', 'このかんじは何と読みますか。', ['はい、ふっています。', 'テレビを見ています。'],
              'Ada kanji di kertas itu yang belum bisa kamu baca.', "There's a kanji on the form you can't read yet."),
         turn('てつだいましょうか。', 'このにもつをもってください。', ['ゆっくり話してください。', 'えいごで話してください。'],
              'Koper ibumu berat sekali.', "Your mom's suitcase is really heavy.", typed=True,
              also=['にもつが大きいです。てつだってください。']),
     ], them='jas')

# Tahap Aturan dan Kemampuan: di apotek.
chat('h-u15', 'klinik',
     'Kamu masuk angin. Kamu pergi ke apotek dekat stasiun. {nama} apotekernya.',
     "You've caught a cold. You go to a pharmacy near the station. {nama} is the pharmacist.", [
         turn('いらっしゃいませ。どうしましたか。', 'のどがいたくて、ねつもあります。', ['手がいたいです。', 'かぎをわすれました。'],
              'Tenggorokanmu sakit dan badanmu demam.', 'Your throat hurts and you have a fever.', typed=True,
              also=['のどがいたいです。']),
         turn('かぜですね。', 'かぜのくすりをください。', ['しんぱいしないでください。', 'かさをかえしました。'],
              'Kamu mau membeli obat flu.', 'You want to buy cold medicine.', typed=True),
         turn('このくすりを飲んでください。', '一日に何回飲みますか。', ['ぜんぶ食べました。', 'いつかえしますか。'],
              'Kamu ingin tahu berapa kali sehari obatnya diminum.', 'You want to know how many times a day to take it.'),
         turn('一日に三回、ごはんを食べてから飲んでください。', 'はい、わかりました。',
              ['今日はそうじしなくてもいいです。', 'お金ははらわなくてもいいです。'],
              'Tiga kali sehari, sesudah makan.', 'Three times a day, after meals.'),
         turn('いえでゆっくり休んでください。', 'はい、ありがとうございます。', ['ここでケータイを出さないでください。', '九時までに来てください。'],
              '{nama} menyuruhmu istirahat di rumah.', '{nama} tells you to rest at home.', typed=True),
     ], them='jas-putih')

# Tahap Teman di Hiroshima: ngobrol santai sepulang kerja.
chat('h-u17', 'jalan',
     'Pulang kerja, kamu jalan bareng {nama}, teman akrabmu di Hiroshima. Kalian ngobrol santai.',
     "On the way home from work, you walk with {nama}, your close friend in Hiroshima. You chat casually.", [
         turn('あした、ひま？', 'うん、ひま。', ['ううん、来ない。', 'いいえ、まだありません。'],
              'Besok kamu libur.', "You're off tomorrow."),
         turn('やたいへ行かない？', 'うん、行く。', ['いいよ。かしてあげる。', 'すごいですね。'],
              'Kamu mau ikut ke yatai.', 'You want to go to the food stall.', typed=True),
         turn('いもうとも来る？', 'ううん、来ない。', ['うん、ひま。', 'おとうとが一人います。'],
              'Adikmu sedang sibuk, jadi tidak ikut.', "Your little sister is busy, so she isn't coming."),
         turn('きのう、何した？', 'えいが見た。おもしろかったよ。', ['ふじさんにのぼったことがあります。', 'あした、ひま？'],
              'Kemarin kamu menonton film yang seru.', 'Yesterday you watched a fun movie.', typed=True),
     ])
