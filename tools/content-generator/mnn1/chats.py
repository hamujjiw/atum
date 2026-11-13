# Naskah obrolan kucing (/ngobrol), satu per unit. Setiap obrolan terjadi di satu tempat yang cocok dengan
# topiknya, lawan bicaranya memegang satu peran dari awal sampai akhir, dan tiap giliran menyambung giliran
# sebelumnya. Kalimatnya diambil dari pelajaran (lewat teks Jepangnya), jadi sudah punya rekaman suara.
# Giliran `typed` dibalas dengan mengetik dan hanya dikoreksi, tanpa benar atau salah.
from core import *

chat('u3', 'stasiun',
     'Kamu menunggu kereta di stasiun Hiroshima. {nama} juga menunggu di sebelahmu.',
     "You're waiting for a train at Hiroshima Station. {nama} is waiting next to you.", [
         turn('それは六ですか。', 'はい、六です。', ['いいえ、七です。', '三時です。'],
              'Dia menunjuk nomor peron di depan kalian. Nomornya enam.',
              'They point at the platform number in front of you. It is six.', typed=True),
         turn('今何時ですか。', '三時です。', ['きょうはやすみです。', '七と八です。'],
              'Jam stasiun menunjukkan jam tiga.', 'The station clock says three.', typed=True),
         turn('あれは九ですか。', 'いいえ、七です。', ['はい、六です。', '午後二時です。'],
              'Dia menunjuk nomor kereta di kejauhan. Nomornya tujuh.',
              'They point at a train number in the distance. It is seven.'),
         turn('あしたはやすみですか。', 'いいえ、あしたはやすみじゃないです。', ['きょうはやすみです。', '今十時です。'],
              'Besok kamu tetap kerja.', 'You still work tomorrow.'),
     ])

chat('u3b', 'rumah',
     'Sore hari di rumah. {nama} teman serumahmu, dan kalian sedang mengatur jadwal minggu ini.',
     "An afternoon at home. {nama} is your housemate, and you're sorting out this week's plans.", [
         turn('今何時ですか。', '三時です。', ['きょうはやすみです。', 'いいえ、五時です。'],
              'Jam dinding menunjukkan jam tiga.', 'The wall clock says three.', typed=True),
         turn('何時までですか。', 'しごとは五時までです。', ['いいえ、あしたはやすみじゃないです。', '七時半です。'],
              'Dia bertanya kerjamu sampai jam berapa. Kerjamu selesai jam lima.',
              "They ask until when you work. You finish at five."),
         turn('あしたはたらきますか。', 'あしたははたらきません。', ['毎日はたらきます。', '月曜日にはたらきます。'],
              'Besok kamu libur.', 'You have tomorrow off.'),
         turn('何時におきますか。', '六時におきます。', ['七時におきます。', '十一時にねます。'],
              'Kamu biasanya bangun jam enam.', 'You usually get up at six.', typed=True),
         turn('何時にねますか。', '十一時にねます。', ['六時におきます。', 'きのう十時にねました。'],
              'Kamu biasanya tidur jam sebelas.', 'You usually go to bed at eleven.'),
     ])

chat('u4', 'jalan',
     'Pagi-pagi kamu bertemu {nama} di jalan dekat rumah.',
     'Early in the morning you run into {nama} on the street near home.', [
         turn('どこへ行きますか。', '駅へ行きます。', ['うちへ帰ります。', 'いいえ、行きません。'],
              'Kamu mau ke stasiun.', "You're heading to the station."),
         turn('何で行きますか。', 'バスで行きます。', ['一人で行きます。', 'ともだちと行きます。'],
              'Kamu naik bus.', "You're taking the bus.", typed=True),
         turn('だれと行きますか。', '一人で行きます。', ['ともだちと行きます。', 'バスで行きます。'],
              'Kamu pergi sendirian.', "You're going alone.", typed=True),
         turn('いつにほんへ行きますか。', 'らいしゅう行きます。', ['五月五日です。', 'ひこうきで行きますよ。'],
              'Dia dengar kamu mau jalan-jalan ke Tokyo. Kamu berangkat minggu depan.',
              "They heard you're going on a trip to Tokyo. You leave next week."),
     ])

chat('u4b', 'stasiun',
     'Kamu bertemu {nama} di stasiun. Dia ingin mengajakmu nonton film.',
     'You run into {nama} at the station. They want to invite you to a movie.', [
         turn('いっしょにえいがを見ませんか。', 'ええ、いいですね。', ['あしたはちょっと…。', '何も食べません。'],
              'Kamu mau ikut.', 'You want to go.'),
         turn('どこで会いましょうか。', '駅で会いましょう。', ['学校でごはんを食べます。', 'うちへ帰ります。'],
              'Stasiun paling dekat untuk kalian berdua.', 'The station is closest for both of you.'),
         turn('何時に会いましょうか。', '六時に会いましょう。', ['六時に帰ります。', '七時におきます。'],
              'Jam enam pas untukmu.', 'Six works for you.', typed=True),
         turn('何で行きますか。', 'バスで行きます。', ['一人で行きます。', 'あるいて駅へ行きます。'],
              'Kamu akan naik bus.', "You'll take the bus."),
         turn('いっしょにごはんを食べませんか。', 'いっしょに食べましょう。', ['あしたはちょっと…。', 'きのうはごはんを食べませんでした。'],
              'Habis nonton, dia mengajak makan. Kamu mau.', 'After the movie, they suggest eating. You want to.',
              typed=True),
     ])

chat('u5', 'restoran',
     '{nama} mengajakmu makan di warung tenda. Dia juga membawa oleh-oleh untukmu.',
     '{nama} takes you to eat at a food stall. They also brought you a souvenir.', [
         turn('おみやげです。どうぞ。', 'ありがとうございます。', ['いいえ、まだです。', 'キムさんにもらいました。'], typed=True),
         turn('もうひるごはんを食べましたか。', 'いいえ、まだです。', ['はい、もう食べました。', 'ごちそうさまでした。'],
              'Kamu belum makan siang.', "You haven't had lunch yet.", typed=True),
         turn('やたいで何を食べますか。', 'やたいでラーメンを食べます。', ['はしで食べます。', 'ともだちに花をあげます。'],
              'Kamu mau makan ramen.', 'You want ramen.'),
         turn('おちゃです。どうぞ。', 'いただきます。', ['ごちそうさまでした。', 'いいえ、まだです。'],
              'Tehnya datang dan kamu mau langsung minum.', 'The tea arrives and you are about to drink it.'),
         turn('ラーメンは何で食べますか。', 'ラーメンをはしで食べます。', ['スプーンでごはんを食べます。', 'えいごで書きます。'],
              'Kamu makan ramen pakai sumpit.', 'You eat ramen with chopsticks.'),
     ])

chat('u6', 'toko',
     'Kamu dan {nama} melihat-lihat barang di toko dekat stasiun.',
     'You and {nama} are browsing a shop near the station.', [
         turn('それは新しいパソコンですか。', 'わたしのパソコンは古いです。', ['新しいかばんです。', 'このくるまは高いです。'],
              'Dia menunjuk komputer di tasmu. Komputermu sudah lama.',
              'They point at the computer in your bag. It is old.'),
         turn('そのみせはしずかですか。', 'あまりしずかじゃないです。', ['しずかなみせです。', '駅はにぎやかです。'],
              'Dia menanyakan toko sebelah yang mau kalian datangi. Toko itu cukup ramai.',
              "They ask about the shop next door you plan to visit. It's fairly busy.", typed=True),
         turn('にほんごはどうですか。', 'とてもおもしろいです。', ['あまり高くないです。', 'このまちはしずかじゃないです。'],
              'Menurutmu bahasa Jepang sangat menarik.', 'You think Japanese is really interesting.'),
         turn('まちはどうですか。', 'このまちはとてもきれいです。', ['このまちはしずかじゃないです。', '大きい駅ですね。'],
              'Menurutmu Hiroshima kota yang sangat cantik.', 'You think Hiroshima is a really pretty town.', typed=True),
     ], offered=False)

chat('u6b', 'jalan',
     'Kamu dan {nama} jalan-jalan keliling kota sambil mengobrol.',
     'You and {nama} stroll around town and chat.', [
         turn('まちはどうですか。', 'しずかなまちです。', ['駅はにぎやかです。', 'このくるまは高いです。'],
              'Kota asalmu tenang.', 'Your hometown is quiet.'),
         turn('にほんごはどうですか。', 'にほんごはむずかしいですが、おもしろいです。',
              ['このほんはおもしろくないです。', 'つまらないえいがでした。'],
              'Menurutmu bahasa Jepang sulit, tapi menarik.', 'You find Japanese hard, but fun.'),
         turn('かんじがわかりますか。', 'すこしわかります。', ['かんじがぜんぜんわかりません。', 'よくわかります。'],
              'Kamu baru mengerti sedikit kanji.', 'You understand a little kanji so far.', typed=True),
         turn('サッカーがすきですか。', 'はい、とてもすきです。', ['しゅくだいがきらいです。', 'おんがくはきらいじゃないです。'],
              'Kamu suka sekali sepak bola.', 'You really love soccer.', typed=True),
         turn('時間がありますか。', 'きょうは時間がありません。', ['よくえいがを見ます。', 'りょうりがすきです。'],
              'Dia mengajak main bola sekarang, tapi hari ini kamu sibuk.',
              "They want to play soccer now, but you're busy today."),
     ])

chat('u7', 'rumah',
     '{nama} menginap di rumahmu dan sedang bersiap pulang.',
     '{nama} stayed over at your place and is getting ready to leave.', [
         turn('わたしのかぎはどこにありますか。', 'かぎはつくえの上にありますよ。',
              ['さいふはかばんの中にあります。', 'ケータイはベッドの下にありました。'],
              'Kamu melihat kuncinya di atas meja.', 'You saw their keys on the desk.'),
         turn('さいふはどこですか。', 'さいふはかばんの中にあります。', ['かぎはつくえの上にありますよ。', 'テーブルの上にあります。'],
              'Dompetnya ada di dalam tasnya.', 'Their wallet is in their bag.', typed=True),
         turn('れいぞうこに何がありますか。', 'れいぞうこの中にみずがあります。', ['へやに何もありません。', 'かばんの中にさいふがあります。'],
              'Sebelum pulang dia haus. Di kulkas cuma ada air.', 'They are thirsty before leaving. There is only water in the fridge.'),
         turn('スーパーはどこにありますか。', 'びょういんのとなりにあります。', ['駅の左にこうえんがあります。', 'みせの中にいます。'],
              'Dia mau belanja di jalan pulang. Supermarketnya di sebelah rumah sakit.',
              'They want to shop on the way home. The supermarket is next to the hospital.', typed=True),
     ], offered=False)

chat('u8', 'taman',
     'Kamu dan {nama} duduk-duduk di taman sambil mengobrol soal keluarga dan kebiasaan.',
     'You and {nama} are hanging out in the park, chatting about family and habits.', [
         turn('かぞくは何人ですか。', '四人です。', ['三人います。', '週に一回です。'],
              'Keluargamu empat orang.', 'There are four people in your family.', typed=True),
         turn('週に何回テニスをしますか。', '週に一回です。', ['毎週テニスをします。', '四人です。'],
              'Kamu main tenis sekali seminggu.', 'You play tennis once a week.', typed=True),
         turn('うちから駅までどのくらいかかりますか。', 'あるいて十分かかります。', ['でんしゃで二時間かかります。', '一時間だけべんきょうしました。'],
              'Dari rumahmu ke stasiun jalan kaki sepuluh menit.', "It's a ten-minute walk from your home to the station."),
         turn('チケットを何まい買いましたか。', '五まい買いました。', ['みっつ買います。', 'チケットを三まいください。'],
              'Kalian mau nonton pertandingan bareng. Kamu sudah beli lima tiket.',
              "You're all going to a game together. You already bought five tickets."),
     ])

chat('u8b', 'toko',
     'Kamu belanja buah. {nama} pegawai tokonya.',
     "You're buying fruit. {nama} works at the shop.", [
         turn('いらっしゃいませ。', 'りんごをひとつください。', ['みかんはりんごより安いです。', 'ふたつあります。'],
              'Kamu mau beli satu apel.', 'You want one apple.'),
         turn('みかんをいくつ買いますか。', 'みっつ買います。', ['ふたつあります。', '週に一回です。'],
              'Kamu juga mau tiga jeruk.', 'You also want three mandarins.', typed=True),
         turn('くだもので何がいちばんすきですか。', 'りんごがいちばんすきです。', ['みかんはりんごより安いです。', 'なつのほうがすきです。'],
              'Kamu paling suka apel.', 'Apples are your favorite.'),
         turn('なつとふゆとどちらがすきですか。', 'なつのほうがすきです。', ['ふゆはなつよりさむいです。', 'きのうはさむかったです。'],
              'Kamu lebih suka musim panas.', 'You prefer summer.', typed=True),
     ], them='celemek', offered=False)

chat('u9', 'stasiun',
     'Kamu baru tiba di stasiun dengan koper besar. {nama} datang menjemputmu.',
     'You just arrived at the station with a big suitcase. {nama} came to pick you up.', [
         turn('にもつをもちましょうか。', 'ええ、おねがいします。', ['カメラがほしいです。', 'きょうは何もしたくないです。'],
              'Kopermu berat sekali.', 'Your suitcase is really heavy.', typed=True),
         turn('何か食べましたか。', 'いいえ、何も食べませんでした。', ['はい、もう食べました。', '何か飲みたいです。'],
              'Sejak pagi kamu belum makan apa-apa.', "You haven't eaten anything since the morning."),
         turn('何が食べたいですか。', 'ラーメンが食べたいです。', ['すしが食べたいです。', 'うみへ行きたいです。'],
              'Kamu ingin makan ramen.', 'You want ramen.', typed=True),
         turn('しゅうまつは何をしたいですか。', 'うみへ行きたいです。', ['きょうは何もしたくないです。', '山にのぼりたいです。'],
              'Akhir pekan kamu ingin ke pantai.', 'This weekend you want to go to the beach.'),
         turn('しゅうまつにえいがかんへえいがを見に行きます。', 'ゆっくり話してください。',
              ['ええ、おねがいします。', 'てつだいましょうか。'],
              'Dia bicara terlalu cepat, kamu belum menangkapnya.', 'They talked too fast and you missed it.'),
     ], me='koper')

chat('u10', 'museum',
     'Kamu berkunjung ke museum. {nama} petugas di sana.',
     "You're visiting a museum. {nama} works there.", [
         turn('いらっしゃいませ。', 'ここでしゃしんをとってもいいですか。', ['このへやに入ってはいけません。', 'いいえ、だめです。'],
              'Kamu ingin memotret lukisannya.', 'You want to take a photo of the paintings.'),
         turn('はい、いいですよ。', 'ここにすわってもいいですか。', ['ここで食べてはいけません。', 'はい、しっています。'],
              'Kakimu pegal dan ada bangku di dekatmu.', 'Your feet hurt and there is a bench nearby.'),
         turn('どこにすんでいますか。', 'とうきょうにすんでいます。', ['リナさんはとうきょうにすんでいます。', '父はぎんこうではたらいています。'],
              'Sambil istirahat kalian mengobrol. Kamu tinggal di Tokyo.', 'You chat while resting. You live in Tokyo.',
              typed=True),
         turn('たなかさんをしっていますか。', 'いいえ、しりません。', ['はい、しっています。', 'やまださんはけっこんしています。'],
              'Dia menunjuk lukisan karya Pak Tanaka. Kamu belum pernah dengar namanya.',
              "They point at a painting by Mr. Tanaka. You've never heard of him.", typed=True),
     ], them='petugas', offered=False)

chat('u11', 'klinik',
     'Kamu sedang tidak enak badan dan periksa ke klinik. {nama} dokternya.',
     "You're not feeling well, so you go to the clinic. {nama} is the doctor.", [
         turn('どうしましたか。', 'のどがいたいです。', ['ピアノをひくことができます。', 'わたしのしゅみはうたをうたうことです。'],
              'Tenggorokanmu sakit.', 'Your throat hurts.', typed=True),
         turn('このくすりを飲んでください。', '毎日くすりを飲まなければなりませんか。',
              ['くすりをわすれないでください。', 'おかねをはらわなければなりませんか。'],
              'Kamu ingin tahu apakah obatnya harus diminum setiap hari.', 'You want to know if you have to take it every day.'),
         turn('三日飲んでください。', 'だいじょうぶですか。', ['にほんごができます。', 'ぜひ行きたいです。'],
              'Kamu masih agak cemas.', "You're still a little worried."),
         turn('しんぱいしないでください。', 'かぜですから、学校を休みます。', ['ピアノをひくことができます。', 'ぜひ行きたいです。'],
              'Kamu memutuskan tidak masuk sekolah dulu.', 'You decide to stay home from school.'),
         turn('あしたは来なくてもいいです。', 'ありがとうございます。', ['いいえ、できません。', 'おかねをはらわなければなりませんか。'],
              typed=True),
     ], them='jas-putih')

chat('u12', 'taman',
     'Sore hari di taman. {nama} teman barumu dari kelas bahasa.',
     'An afternoon in the park. {nama} is a new friend from your language class.', [
         turn('休みの日は何をしますか。', 'ゲームをしたり、えいがを見たりします。',
              ['きょうはへやをそうじしなければなりません。', 'せんせいになりたいです。'],
              'Di hari libur kamu biasanya main gim dan nonton film.', 'On days off you usually play games and watch movies.'),
         turn('ふじさんにのぼったことがありますか。', 'いいえ、一度もありません。', ['はい、一度あります。', 'すもうを見たことがあります。'],
              'Kamu belum pernah mendaki Gunung Fuji.', "You've never climbed Mount Fuji.", typed=True),
         turn('あした、ひま？', 'うん、ひまだよ。', ['ううん、行かない。', 'ううん、あまりおいしくない。'],
              'Kalian makin akrab, jadi dia mulai bicara santai. Besok kamu senggang.',
              "You're getting close, so they switch to casual talk. You're free tomorrow."),
         turn('いっしょにえいが見ない？', 'うん、見る。', ['ううん、行かない。', 'えいがを見た。'],
              'Kamu mau ikut.', 'You want to go.', typed=True),
     ], offered=False)

chat('u13', 'taman',
     'Minggu ini ada festival di taman. {nama} mengajakmu.',
     "There's a festival in the park this week. {nama} asks you to come.", [
         turn('いっしょにおまつりに行きませんか。', 'ええ、いいですね。', ['あしたはちょっと…。', 'きのうはまけました。'],
              'Kamu mau ikut.', 'You want to go.'),
         turn('はなびが見たいです。', 'はなびはいつですか。', ['土曜日です。', 'にほんがかつと思います。'],
              'Kamu ingin tahu kapan kembang apinya.', 'You want to know when the fireworks are.'),
         turn('土曜日です。', 'たぶんリナさんは来ないと思います。', ['リナさんはきっと来ると思います。', 'ええ、行きます。'],
              'Mbak Rina, teman kalian, sibuk hari Sabtu.', 'Your friend Rina is busy on Saturday.'),
         turn('リナさんは何と言いましたか。', 'いそがしいと言いました。', ['キムさんはわからないと言いました。', 'たなかさんはパーティーに行くと言いました。'],
              typed=True),
         turn('おまつりはたのしいと思います。', 'わたしもおなじいけんです。', ['いいえ、おもしろいですよ。', 'ええ、とてもつかれました。'],
              'Kamu juga berpikir begitu.', 'You think so too.', typed=True),
     ])

chat('u14', 'jalan',
     '{nama} baru pindah ke kotamu. Kamu menemaninya jalan-jalan.',
     '{nama} just moved to your town. You are showing them around.', [
         turn('駅はどこですか。', '右へまがると、駅があります。', ['まっすぐ行くと、こうえんがあります。', 'どこできっぷを買いますか。'],
              'Kalau belok kanan, ada stasiun.', "Turn right and you'll find the station."),
         turn('めがねをかけている人はだれですか。', 'めがねをかけている人はたなかさんです。',
              ['あかいぼうしをかぶっている人はリナさんです。', 'くろいかばんをもっている人はせんせいです。'],
              'Orang berkacamata itu Pak Tanaka, tetanggamu.', 'The man with glasses is Mr. Tanaka, your neighbor.'),
         turn('ひまなとき、何をしますか。', 'ひまなとき、ゲームをします。', ['さむいとき、あついおちゃを飲みます。', 'ねるとき、「おやすみなさい」と言います。'],
              'Saat senggang kamu main gim.', 'In your free time you play games.', typed=True),
         turn('道をわたるとき、気をつけてください。', 'ありがとうございます。', ['子どものとき、とうきょうにすんでいました。', 'あかいくつがほしいです。'],
              'Kalian mau menyeberang jalan.', 'You are about to cross the street.', typed=True),
     ], offered=False)

chat('u15', 'rumah',
     'Hari ini ulang tahun nenek. Kamu dan {nama} menyiapkan kejutan.',
     "It's Grandma's birthday today. You and {nama} are preparing a surprise.", [
         turn('きょうはおばあさんのたんじょうびです。', 'おいわいに何をあげましょうか。', ['おかしをぜんぶ食べました。', 'じぶんでなおします。'],
              'Kamu ingin memberi hadiah.', 'You want to give her a present.'),
         turn('花をあげましょう。', 'ええ、いいですね。', ['ともだちは何をくれましたか。', 'だれがくれましたか。'],
              'Kamu setuju.', 'You agree.', typed=True),
         turn('だれがくれましたか。', 'おばあさんがくれました。', ['ともだちがおかしをくれました。', 'おじいさんがとけいをくれました。'],
              'Dia menunjuk camilan di meja. Itu dari nenek.', 'They point at the snacks on the table. Grandma gave them.',
              typed=True),
         turn('だれにてつだってもらいましたか。', '母がパーティーのじゅんびをしてくれました。',
              ['ともだちにしゅくだいをてつだってもらいました。', 'たなかさんがせつめいしてくれました。'],
              'Dia bertanya siapa yang membantu menyiapkan pesta. Ibumu yang menyiapkannya.',
              'They ask who helped get the party ready. Your mom did.'),
     ])

chat('u16', 'bandara',
     'Kamu akan berangkat kuliah ke Jepang. {nama} mengantarmu ke bandara.',
     "You're leaving to study in Japan. {nama} sees you off at the airport.", [
         turn('ゆめは何ですか。', 'にほんごのせんせいになることです。', ['せかいりょこうをしたいです。', 'しょうらい、いなかにすみたいです。'],
              'Kamu ingin jadi guru bahasa Jepang.', 'You want to become a Japanese teacher.'),
         turn('がんばったら、きっとできると思います。', 'はい、がんばります。', ['いくらねても、ねむいです。', 'いくらべんきょうしても、かんじはむずかしいです。'],
              typed=True),
         turn('くうこうについたら、電話してください。', 'はい、ついたら電話します。', ['駅についたら、れんらくします。', 'うちへ帰ったら、シャワーをあびます。']),
         turn('むずかしくても、あきらめないでください。', 'ありがとうございます。', ['雨がふったら、行きません。', '高くても、買います。'],
              typed=True),
     ], me='koper', offered=False)
