# Naskah obrolan kucing Kota 3 (Okayama, ID unit lama k2-u1..k2-u16). Aturannya sama dengan mnn1/chats.py.
from core import *

chat('k2-u1', 'stasiun',
     'Kamu baru tiba di Stasiun Okayama dan bingung mencari halte bus. {nama} petugas di stasiun.',
     "You just arrived at Okayama Station and can't find the bus stop. {nama} works at the station.", [
         turn('どうしたんですか。', '道にまよったんです。', ['ちょっとつかれたんです。', 'おなかがすいたんです。'],
              'Kamu tersesat.', "You're lost."),
         turn('道にまよったんですか。', 'はい、そうなんです。', ['アニメがすきなんです。', 'ええ、近いですよ。'],
              'Kamu membenarkan bahwa kamu tersesat.', 'You confirm that you got lost.', typed=True,
              also=['はい、はじめてなんです。']),
         turn('どこへ行くんですか。',
              S('ホテルへ行くんです。', 'Saya mau ke hotel.', "I'm going to the hotel."),
              ['十時に出るんです。', 'こうばんへ行くんです。'],
              'Kamu mau pergi ke hotel.', "You're heading to the hotel.",
              typed=True),
         turn(S('バスで十分ぐらいです。', 'Naik bus sekitar sepuluh menit.', 'It takes about ten minutes by bus.'),
              'きっぷを買いたいんですが、どうやって買いますか。',
              ['ケータイをなくしたんです。', 'つぎの駅で降ります。'],
              'Kamu ingin beli tiket bus dan bertanya caranya.', 'You want to buy a bus ticket and ask how.'),
         turn('のりばはこちらです。', 'ありがとうございます。たすかります。', ['道にまよったんですか。', 'ちずがほしいんですが…。'],
              'Kamu berterima kasih kepada petugas.', 'You thank the station staff.',
              typed=True),
     ], them='petugas')

chat('k2-u2', 'restoran',
     'Kamu dan {nama} mampir ke kedai lokal dekat Stasiun Okayama.',
     'You and {nama} stop by a local diner near Okayama Station.', [
         turn('よかったら、いっしょに食べませんか。', 'ええ、いいですね。', ['すみません、あしたは来られません。', 'もう食べられません。'],
              'Kamu lapar dan mau ikut.', "You're hungry and want to join."),
         turn('すしが食べられますか。', 'はい、食べられます。', ['からいものは食べられません。', 'いいえ、つくれません。'],
              'Kamu suka sushi.', 'You like sushi.', typed=True),
         turn('これはぶたにくですか。', 'いいえ、ぶたにくじゃないですよ。', ['はい、食べられます。', 'ひらがなが書けます。'],
              'Bukan, makanan ini bukan daging babi.', "No, this dish isn't pork.", typed=True),
         turn('わさびはすこし食べられます。', 'からいものは食べられません。', ['これはぶたにくですか。', 'どこで買えますか。'],
              'Kamu bilang tidak bisa makan makanan pedas.', "You say you can't eat spicy food."),
         turn('よかったら、どうぞ。', 'もう食べられません。', ['すしが食べられますか。', 'どこで買えますか。'],
              'Kamu sudah kenyang sekali.', "You're completely full.", typed=True),
     ], offered=False)

chat('k2-u3', 'restoran',
     'Kamu dan {nama} duduk di kafe dekat Stasiun Okayama sambil mencari penginapan.',
     'You and {nama} sit in a cafe near Okayama Station, looking for an inn.', [
         turn('どうしてこのカフェが好きなんですか。', 'しずかだし、コーヒーもおいしいし、よく来ます。',
              ['あのりょかんは高いし、駅から遠いし…。', 'つかれたから、もう帰る。'],
              'Kafenya tenang dan kopinya enak.', 'The cafe is quiet and the coffee is good.'),
         turn('何をしながら、べんきょうしますか。', 'おんがくを聞きながら、べんきょうします。',
              ['テレビを見ながら、ごはんを食べます。', 'いっしょにカフェへ行きませんか。'],
              'Kamu biasa belajar sambil mendengarkan musik.', 'You usually study with music on.', typed=True,
              also=['ラジオを聞きながら、べんきょうします。']),
         turn('どのりょかんがいいですか。', 'このりょかんは安いし、駅から近いし、いいですね。',
              ['雨がふっているから、タクシーで行きます。', 'それに、ももがおいしいです。'],
              'Penginapan yang kamu lihat murah dan dekat stasiun.', 'The inn you found is cheap and near the station.'),
         turn('じゃ、ここにしましょう。', 'いいですね。そうしましょう。', ['どのりょかんがいいですか。', 'つかれたから、もう帰る。'],
              'Kamu setuju.', 'You agree.', typed=True),
     ])

chat('k2-u4', 'rumah',
     'Besok kamu dan {nama} berangkat jalan-jalan. Malam ini kalian bersiap di rumah.',
     "Tomorrow you and {nama} leave on a trip. Tonight you're getting ready at home.", [
         turn('じゅんびはもうできましたか。', 'はい、もうできました。', ['さいふをわすれてしまいました。', 'ドアがあいています。'],
              'Kamu sudah siap.', "You're all set.", typed=True),
         turn('もうよやくしましたか。', 'はい、きのうよやくしておきました。', ['道をしらべておきます。', 'ケーキをぜんぶ食べてしまいました。'],
              'Penginapannya sudah kamu pesan kemarin.', 'You booked the inn yesterday.'),
         turn('まどがあいていますか。', 'いいえ、しまっています。', ['でんきがけしてあります。', 'このいすはこわれています。'],
              'Jendelanya tertutup.', 'The window is closed.', typed=True),
         turn('どうしたんですか。', 'かぎをなくしてしまいました。', ['じゅんびをしておきます。', 'まどがあけてあります。'],
              'Kamu tidak menemukan kuncimu.', "You can't find your key."),
     ], offered=False)

chat('k2-u5', 'taman',
     'Kamu dan {nama} duduk di taman, merencanakan jalan-jalan besok.',
     "You and {nama} sit in the park, planning tomorrow's outing.", [
         turn('あしたくらしきへ行こうか。', 'うん、行こう。', ['もうおそいから、帰ろう。', '何を食べようか。'],
              'Kamu mau ikut.', 'You want to go.', typed=True),
         turn('何時に出ようか。', '九時に出よう。', ['ちょっと休もう。', 'ここでしゃしんをとろう。'],
              'Menurutmu jam sembilan.', 'You think nine works.'),
         turn('あした何をするつもりですか。', 'くらしきでさんぽするつもりです。',
              ['今日は何もしないつもりです。', '新しいじてんしゃを買おうと思っています。'],
              'Kamu berniat jalan-jalan di Kurashiki.', 'You plan to walk around Kurashiki.'),
         turn('このおちゃ、飲んでみて。', 'きびだんごを食べてみます。', ['しんかんせんで帰ろうと思っています。', 'うん、行こう。'],
              'Kamu malah ingin mencoba kibidango.', 'You would rather try the kibidango.', typed=True,
              also=['日本語で話してみましょう。']),
     ])

chat('k2-u6', 'klinik',
     'Kamu ke klinik karena tidak enak badan. {nama} dokternya.',
     "You go to the clinic because you feel unwell. {nama} is the doctor.", [
         turn('今日はどうしましたか。', 'きのうからねつがあるんです。', ['あしたははれるでしょう。', 'むりしないほうがいいです。'],
              'Kamu demam sejak kemarin.', "You've had a fever since yesterday."),
         turn('三日ぐらい休んだほうがいいでしょう。', 'どうしたらいいですか。', ['ゆっくり休んだほうがいいです。', 'おだいじに。'],
              'Kamu ingin tahu harus bagaimana selain istirahat.', 'You want to know what else to do.', typed=True),
         turn('くすりを飲んだほうがいいです。', 'のどがいたいんです。', ['かぜかもしれません。', 'あしたはくもりでしょう。'],
              'Tenggorokanmu juga sakit.', 'Your throat hurts too.', typed=True),
         turn('おだいじに。', 'ありがとうございます。', ['のどがいたいんです。', '天気よほうで見ました。']),
     ], them='jas-putih', offered=False)

chat('k2-u7', 'jalan',
     'Kamu ingin ke Korakuen dan bertanya ke {nama} di jalan.',
     'You want to get to Korakuen and ask {nama} on the street.', [
         turn('どうしたんですか。', 'すみません、こうらくえんへ行きたいんですが。', ['安ければ、買います。', 'いそごう。'],
              'Kamu mau ke Korakuen.', 'You want to go to Korakuen.'),
         turn('あのバスに乗れば、すぐですよ。', 'きっぷはどこで買えばいいですか。', ['雨がふれば、うちにいます。', 'どのバスに乗ればいいですか。'],
              'Kamu ingin tahu di mana beli tiketnya.', 'You want to know where to buy a ticket.', typed=True),
         turn('駅で買えばいいですよ。', 'ありがとうございます。たすかります。', ['おみやげは何がいいですか。', '高ければ、買いません。'],
              'Kamu berterima kasih.', 'You thank them.', typed=True),
         turn('おみやげなら、きびだんごがいいですよ。', 'じゃ、そうしよう。', ['時間があれば、くらしきへ行きたいです。', 'どうすればいいですか。'],
              'Kamu setuju dengan sarannya.', 'You agree with the suggestion.'),
     ])

chat('k2-u8', 'sekolah',
     'Di kelas, {nama} gurumu bertanya tentang belajarmu.',
     'In class, {nama}, your teacher, asks about your studies.', [
         turn('何のために、日本語をべんきょうしているんですか。', '日本ではたらくためです。',
              ['けんこうのために、毎朝あるいています。', 'およげるようになりました。'],
              'Kamu ingin bekerja di Jepang.', 'You want to work in Japan.', typed=True),
         turn('いつから読めるようになったんですか。', 'かんじが読めるようになりました。',
              ['わすれないように、メモします。', 'りょこうのために、お金をためています。'],
              'Sekarang kamu sudah bisa membaca kanji.', 'You can read kanji now.'),
         turn('すごいですね。', '日本語が話せるように、毎日れんしゅうしています。',
              ['おくれないように、早くねます。', 'カメラを買うために、アルバイトをしています。'],
              'Kamu berlatih setiap hari supaya bisa bicara.', 'You practice every day so you can speak.'),
         turn('がんばってください。', 'はい、がんばります。', ['よく見えるように、前にすわりましょう。', 'すごいですね。'],
              typed=True),
     ], them='kemeja', offered=False)

chat('k2-u9', 'toko',
     'Kamu dan {nama} memilih oleh-oleh di toko dekat Stasiun Okayama.',
     'You and {nama} pick souvenirs at a shop near Okayama Station.', [
         turn('どれがいいと思いますか。', 'このきびだんごはおいしそうですね。', ['このくつはあるきにくいです。', '飲みすぎないでください。'],
              'Kibidango itu kelihatannya enak.', 'The kibidango look tasty.'),
         turn('このきびだんごはおいしそうですね。', 'でも、ちょっと高すぎますね。', ['雨がふりそうです。', 'このちずはわかりやすいです。'],
              'Tapi harganya terlalu mahal.', 'But they cost too much.', typed=True),
         turn('このかばんはかるくて、持ちやすいです。', 'じゃ、これをください。', ['このにもつはおもすぎます。', 'みんなたのしそうですね。'],
              'Kamu memutuskan membeli tas itu.', 'You decide to buy the bag.', typed=True),
         turn(S('おみやげをたくさん買いました。', 'Saya membeli banyak oleh-oleh.', 'I bought a lot of souvenirs.'),
              'そのかばんはおもそうですね。', ['この本は読みやすいです。', 'きのうは食べすぎました。'],
              'Kamu melihat tas temanmu yang berat.', "You notice your friend's heavy bag."),
     ])

chat('k2-u10', 'stasiun',
     'Kamu bertemu {nama} di Stasiun Okayama dan bertukar kabar.',
     'You run into {nama} at Okayama Station and swap news.', [
         turn('らいしゅう、おまつりがあるそうです。', 'へえ、ほんとうですか。', ['ねつがあるみたいです。', 'だれもいないようです。'],
              'Kamu terkejut.', "You're surprised.", typed=True),
         turn('花火も見られるそうです。', 'じゃ、いっしょに行こうよ。', ['先生は来ないそうです。', 'ねこはねむいみたいです。'],
              'Kamu ingin pergi bersama.', 'You want to go together.'),
         turn('おまつりは人が多いらしいです。', 'へえ、ほんとうですか。', ['外は雨がふっているようです。', 'みせはしまっているみたいです。'],
              typed=True),
         turn('あしたの天気はどうでしょう。', '天気よほうによると、あしたは雨だそうです。',
              ['あのみせのラーメンはおいしいらしいです。', 'ここに新しい駅ができるらしいです。'],
              'Prakiraan cuaca bilang besok hujan.', 'The forecast says rain tomorrow.'),
     ], them='petugas', offered=False)

chat('k2-u11', 'rumah',
     '{nama} mampir ke rumahmu sore ini. Hari ini kamu sial sekali.',
     "{nama} drops by your place this evening. You've had a terrible day.", [
         turn('どうしたんですか。げんきがないですね。', '今日は雨にふられて、さいふもぬすまれたんです。',
              ['母にほめられました。', 'このまんがはせかいで読まれています。'],
              'Kamu kehujanan dan dompetmu dicuri.', 'You got rained on and your wallet was stolen.'),
         turn('それはたいへんでしたね。', 'でんしゃで足をふまれました。', ['先生にほめられました。', 'きびだんごは岡山でつくられています。'],
              'Di kereta kakimu juga terinjak.', 'On the train someone stepped on your foot too.', typed=True),
         turn('けいさつにれんらくしたほうがいいですよ。', 'ありがとうございます。', ['だれにしかられたんですか。', 'もうしかられませんよ。'],
              'Kamu berterima kasih atas sarannya.', 'You thank them for the advice.', typed=True),
         turn('だいじょうぶですか。', 'ねこにケーキを食べられました。', ['このアプリはたくさんの人に使われています。', '先生にしかられました。'],
              'Ternyata kuemu juga dimakan kucing.', 'Turns out the cat ate your cake too.'),
     ])

chat('k2-u12', 'toko',
     'Kamu kerja paruh waktu di toko. {nama} manajernya.',
     'You work part-time at a shop. {nama} is the manager.', [
         turn('どうしたんですか。', 'あした休ませてもらえませんか。', ['ここはわたしにはらわせてください。', '子どもをこうえんであそばせます。'],
              'Kamu ingin libur besok.', 'You want tomorrow off.'),
         turn('どうしてですか。', 'きのうからねつがあるんです。', ['ちょっとかんがえさせてください。', 'しゅくだいをさせます。'],
              'Kamu demam sejak kemarin.', "You've had a fever since yesterday.", typed=True),
         turn('いいですよ。ゆっくり休んでください。', 'ありがとうございます。', ['子どもに何をさせますか。', 'ねこをベッドでねさせます。'],
              typed=True),
         turn('子どもに何をさせますか。', 'しゅくだいをさせます。', ['今日は早く帰らせてください。', 'ここでしゃしんをとらせてもらいました。'],
              'Kamu menyuruh anakmu mengerjakan PR.', 'You have your kids do homework.'),
     ], them='celemek', me='celemek', offered=False)

chat('k2-u13', 'museum',
     'Kamu dan {nama} berkunjung ke museum seni di Okayama.',
     'You and {nama} visit an art museum in Okayama.', [
         turn('びじゅつかんは何時までか、しっていますか。', 'じゃ、しらべてみます。', ['えいがを見るのが好きです。', '雨なので、うちにいます。'],
              'Kamu tidak tahu, jadi akan mencari tahu.', "You don't know, so you'll look it up."),
         turn('ここでしゃしんをとってもいいですか。', 'しゃしんをとってもいいかどうか、聞いてみましょう。',
              ['かんじを書くのはむずかしいです。', '早くおきるのがにがてです。'],
              'Kamu tidak yakin boleh memotret.', "You're not sure photos are allowed."),
         turn('何をするのが好きですか。', 'えいがを見るのが好きです。', ['道がわからないので、ちずを見ます。', 'おいしいかどうか、食べてみます。'],
              'Kamu suka menonton film.', 'You like watching movies.', typed=True,
              also=['わたしはりょうりをするのが好きです。']),
         turn('おそくなるので、先に帰ってください。',
              S('わかりました。また会いましょう。', 'Baiklah. Sampai bertemu lagi.', 'Got it. See you again.'),
              ['日本語を話すのはたのしいです。', 'はじめてなので、よくわかりません。'],
              'Kamu paham dan pamit pulang duluan.', 'You understand and head home first.',
              typed=True),
     ], them='petugas')

chat('k2-u14', 'toko',
     'Kamu tiba di penginapan tradisional. {nama} pemiliknya.',
     'You arrive at a traditional inn. {nama} runs it.', [
         turn('いらっしゃいませ。どうぞお入りください。', 'よやくしたキムです。', ['先生は今いらっしゃいますか。', 'こちらをお使いください。'],
              'Kamu Kim dan sudah memesan.', "You're Kim and have a reservation."),
         turn('おなまえをお書きください。', 'しつれいします。', ['何をめしあがりますか。', '先生はもうお帰りになりました。'],
              typed=True),
         turn('どうぞめしあがってください。', 'ありがとうございます。いただきます。', ['どうぞ、おかけください。', 'しつれいします。'],
              'Kamu menerima teh dan kuenya.', 'You accept the tea and sweets.', typed=True),
         turn('この本をお読みになりましたか。', 'いいえ、まだです。', ['こちらでおまちください。', '先生は何とおっしゃいましたか。'],
              'Kamu belum membacanya.', "You haven't read it yet."),
     ], offered=False)

chat('k2-u15', 'rumah',
     'Kamu datang ke acara di rumah warga Okayama. {nama} tuan rumahnya.',
     "You come to a gathering at a local's home in Okayama. {nama} is the host.", [
         turn('どちらからいらっしゃいましたか。', 'インドネシアからまいりました。', ['コーヒーにいたします。', 'おてつだいしましょうか。'],
              'Kamu dari Indonesia.', 'You come from Indonesia.', typed=True),
         turn('どうぞよろしくおねがいいたします。', 'こちらこそ、よろしくおねがいいたします。',
              ['あしたもういちどまいります。', 'しゃしんをおとりしましょうか。'],
              'Kamu membalas salamnya dengan sopan.', 'You return the greeting politely.'),
         turn('にもつをお持ちしましょうか。', 'ありがとうございます。おねがいします。', ['いいえ、まだです。', 'もういちど言っていただけませんか。'],
              'Kamu menerima tawarannya.', 'You accept the offer.', typed=True),
         turn('ここに書いていただけませんか。', 'ええ、いいですよ。', ['駅でおまちしています。', '今、岡山にすんでおります。'],
              'Kamu bersedia.', "You're happy to."),
     ])

chat('k2-u16', 'bandara',
     'Hari terakhir di Okayama. {nama} mengantarmu ke bandara.',
     'Your last day in Okayama. {nama} sees you off at the airport.', [
         turn('今、どこにいますか。', '今、くうこうについたところです。', ['さっき食べたばかりです。', '今、しらべているところです。'],
              'Kamu baru sampai di bandara.', 'You just got to the airport.'),
         turn('つぎはどこへ行くんですか。', '今、しらべているところです。', ['日本へ来たばかりです。', 'ひこうきはもうすぐ出ます。'],
              'Kamu masih mencari tahu.', "You're still looking into it."),
         turn('いろいろおせわになりました。', 'また会いましょう。', ['このくつは買ったばかりです。', 'ねているあいだに、雨がふりました。'],
              'Kamu ingin bertemu lagi.', 'You want to meet again.', typed=True),
         turn('また会いましょう。', '気をつけて。', ['いろいろおせわになりました。', '今から出るところです。'],
              typed=True),
     ], me='koper', offered=False)
