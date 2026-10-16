# Naskah obrolan kucing (/ngobrol), satu per unit. Setiap obrolan terjadi di satu tempat yang cocok dengan
# topiknya, lawan bicaranya memegang satu peran dari awal sampai akhir, dan tiap giliran menyambung giliran
# sebelumnya. Kalimatnya diambil dari pelajaran (lewat teks Jepangnya), jadi sudah punya rekaman suara.
# Giliran `typed` dibalas dengan mengetik dan hanya dikoreksi, tanpa benar atau salah.
from core import *

# Sapaan tanpa nama orang, supaya kucing lawan bicara tidak memperkenalkan diri dengan nama manusia.
HAJIME = sentence('u1', 'はじめまして。', 'Salam kenal.', 'Nice to meet you.')

chat('u1', 'restoran',
     'Acara kenalan pelajar asing di sebuah kedai ramen. {nama} menghampirimu. Kamu pelajar dari Indonesia.',
     "A meetup for international students at a ramen shop. {nama} comes over. You're a student from Indonesia.", [
         turn(HAJIME, 'よろしくおねがいします。', ['あのひとはたなかさんです。', 'いいえ、がくせいじゃありません。']),
         turn('あなたはがくせいですか。', 'はい、がくせいです。', ['いいえ、かいしゃいんです。', 'はい、かいしゃいんです。']),
         turn('あなたはインドネシアじんですか。', 'はい、インドネシアじんです。',
              ['いいえ、がくせいじゃありません。', 'たなかさんはにほんじんです。'], typed=True,
              also=['はい、そうです。']),
         turn('あのひとはだれですか。', 'あのひとはやまださんです。', ['あのひとはたなかさんです。', 'あのひとはてんいんです。'],
              'Dia menunjuk gurumu, Bu Yamada.', 'They point at your teacher, Ms. Yamada.'),
         turn('ジョンさんはせんせいですか。', 'いいえ、いしゃです。', ['はい、そうです。', 'わたしはせんせいじゃありません。'],
              'Mas John, temanmu, bekerja sebagai dokter.', 'Your friend John works as a doctor.', typed=True),
     ])

chat('u2', 'toko',
     'Kamu masuk ke toko jam. {nama} pegawai tokonya.',
     'You walk into a watch shop. {nama} works there.', [
         turn('いらっしゃいませ。', 'このとけいはどこのですか。', ['これはほんです。', 'あのくるまはだれのですか。'],
              'Kamu tertarik pada sebuah jam dan ingin tahu buatan mana.',
              'A watch catches your eye, and you want to know where it is from.'),
         turn('にほんのです。', 'じゃ、これをください。', ['それはペンじゃありません。', 'しょくどうはそこです。'],
              'Kamu memutuskan membelinya.', 'You decide to buy it.', typed=True),
         turn('そのかさはあなたのですか。', 'はい、わたしのです。', ['いいえ、かばんです。', 'このじしょはキムさんのです。'],
              'Payung di dekat kasir memang punyamu.', 'The umbrella by the register is yours.', typed=True,
              also=['はい、そうです。']),
         turn('トイレはあそこです。', 'どうも。', ['いらっしゃいませ。', 'そこはしょくどうですか。'],
              'Tadi kamu sempat bertanya letak toilet.', 'Earlier you asked where the restroom is.'),
     ], them='celemek')

chat('u3', 'kantor',
     'Jam istirahat di kantor. {nama} rekan kerjamu.',
     'Break time at the office. {nama} is your coworker.', [
         turn('今何時ですか。', '三時です。', ['きょうはやすみです。', 'いいえ、五時です。'],
              'Jam dinding menunjukkan jam tiga.', 'The wall clock says three.', typed=True),
         turn('何時までですか。', 'しごとは五時までです。', ['いいえ、あしたはやすみじゃありません。', '七時半です。'],
              'Dia bertanya kerjamu sampai jam berapa. Kerjamu selesai jam lima.',
              "They ask until when you work. You finish at five."),
         turn('あしたはたらきますか。', 'あしたははたらきません。', ['毎日はたらきます。', '月曜日にはたらきます。'],
              'Besok kamu libur.', 'You have tomorrow off.'),
         turn('何時におきますか。', '六時におきます。', ['七時におきます。', '十一時にねます。'],
              'Kamu biasanya bangun jam enam.', 'You usually get up at six.', typed=True),
         turn('何時にねますか。', '十一時にねます。', ['六時におきます。', 'きのう十時にねました。'],
              'Kamu biasanya tidur jam sebelas.', 'You usually go to bed at eleven.'),
     ], me='jas', them='jas')

chat('u4', 'jalan',
     'Kamu bertemu {nama} di jalan. Dia ingin mengajakmu nonton film.',
     'You run into {nama} on the street. They want to invite you to a movie.', [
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

chat('u5', 'rumah',
     '{nama} main ke rumahmu sambil membawa oleh-oleh.',
     '{nama} comes over to your place with a souvenir.', [
         turn('おみやげです。どうぞ。', 'ありがとうございます。', ['いいえ、まだです。', 'キムさんにもらいました。'], typed=True),
         turn('だれにもらいましたか。', '母にかばんをもらいました。', ['母に花をあげました。', 'ともだちにかさをかりました。'],
              'Dia menanyakan tas barumu. Tas itu dari ibumu.', 'They ask about your new bag. It was from your mom.'),
         turn('もうひるごはんを食べましたか。', 'いいえ、まだです。', ['はい、もう食べました。', 'もうひるごはんを食べました。'],
              'Kamu belum makan siang.', "You haven't had lunch yet.", typed=True),
         turn('いっしょにごはんを食べませんか。', 'ええ、いいですね。', ['あしたはちょっと…。', 'はい、もう食べました。'],
              'Kamu mau makan bersama.', 'You want to eat together.'),
         turn('何で食べますか。', 'はしで食べます。', ['スプーンでごはんを食べます。', 'えいごで書きます。'],
              'Kamu biasa makan pakai sumpit.', 'You usually eat with chopsticks.'),
     ])

chat('u6', 'taman',
     'Kamu dan {nama} duduk-duduk di taman sambil mengobrol.',
     'You and {nama} hang out in the park and chat.', [
         turn('あなたのまちはどうですか。', 'しずかなまちです。', ['駅はにぎやかです。', 'このくるまは高いです。'],
              'Kota asalmu tenang.', 'Your hometown is quiet.'),
         turn('にほんごはどうですか。', 'にほんごはむずかしいですが、おもしろいです。',
              ['このほんはおもしろくないです。', 'つまらないえいがでした。'],
              'Menurutmu bahasa Jepang sulit, tapi menarik.', 'You find Japanese hard, but fun.'),
         turn('かんじがわかりますか。', 'すこしわかります。', ['かんじがぜんぜんわかりません。', 'よくわかります。'],
              'Kamu baru mengerti sedikit kanji.', 'You understand a little kanji so far.', typed=True),
         turn('サッカーがすきですか。', 'はい、とてもすきです。', ['しゅくだいがきらいです。', 'おんがくはきらいじゃありません。'],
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
         turn('れいぞうこに何がありますか。', 'れいぞうこの中にみずがあります。', ['へやに何もありません。', 'かばんの中にペンがあります。'],
              'Sebelum pulang dia haus. Di kulkas cuma ada air.', 'They are thirsty before leaving. There is only water in the fridge.'),
         turn('スーパーはどこにありますか。', 'びょういんのとなりにあります。', ['駅の左にこうえんがあります。', 'きょうしつの中にいます。'],
              'Dia mau belanja di jalan pulang. Supermarketnya di sebelah rumah sakit.',
              'They want to shop on the way home. The supermarket is next to the hospital.', typed=True),
     ])

chat('u8', 'toko',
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
     ], them='celemek')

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
     ], them='petugas')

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

chat('u12', 'sekolah',
     'Jam istirahat di sekolah. {nama} teman sekelas yang baru kamu kenal.',
     'Break time at school. {nama} is a classmate you just met.', [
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
     ], me='seragam', them='seragam')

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
              'Kalau belok kanan, ada stasiun.', 'Turn right and there is the station.'),
         turn('めがねをかけている人はだれですか。', 'めがねをかけている人はたなかさんです。',
              ['あかいぼうしをかぶっている人はリナさんです。', 'くろいかばんをもっている人はせんせいです。'],
              'Orang berkacamata itu Pak Tanaka, tetanggamu.', 'The man with glasses is Mr. Tanaka, your neighbor.'),
         turn('ひまなとき、何をしますか。', 'ひまなとき、ゲームをします。', ['さむいとき、あついおちゃを飲みます。', 'ねるとき、「おやすみなさい」と言います。'],
              'Saat senggang kamu main gim.', 'In your free time you play games.', typed=True),
         turn('道をわたるとき、気をつけてください。', 'ありがとうございます。', ['子どものとき、とうきょうにすんでいました。', 'あかいくつがほしいです。'],
              'Kalian mau menyeberang jalan.', 'You are about to cross the street.', typed=True),
     ])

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
         turn('あなたのゆめは何ですか。', 'にほんごのせんせいになることです。', ['せかいりょこうをしたいです。', 'しょうらい、いなかにすみたいです。'],
              'Kamu ingin jadi guru bahasa Jepang.', 'You want to become a Japanese teacher.'),
         turn('がんばったら、きっとできると思います。', 'はい、がんばります。', ['いくらねても、ねむいです。', 'いくらべんきょうしても、かんじはむずかしいです。'],
              typed=True),
         turn('くうこうについたら、電話してください。', 'はい、ついたら電話します。', ['駅についたら、れんらくします。', 'うちへ帰ったら、シャワーをあびます。']),
         turn('むずかしくても、あきらめないでください。', 'ありがとうございます。', ['雨がふったら、行きません。', '高くても、買います。'],
              typed=True),
     ], me='koper')
