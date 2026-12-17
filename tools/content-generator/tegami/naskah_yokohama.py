# Naskah 8 surat Tegami Yokohama (bentuk sama dengan naskah_nagoya.py). Batasnya Paw terakhir tahap peta pemicunya;
# dipasang letters.py lewat compile_paw_letters(city='yokohama') dan diperiksa dengan kamus Paw di n2/kegiatan_yokohama.py.
# Id surat-yk1..yk8 supaya tidak bentrok dengan kota lain.

LETTERS_YOKOHAMA = [
dict(id='surat-yk1', limit='paw-196', stage=58, after='Yokohama tahap peta 2', sender='atum', place='Osaka',
 title=('Pelabuhan Yokohama', 'Port of Yokohama'),
 paras=[
  ('こんにちは。アトムです。げんきですか。', 'Halo. Saya Atum. Apakah kamu sehat?', 'Hello. It is Atum. How are you?'),
  ('クロさんは、横浜に着いたそうですね。貿易をけいきに、横浜は大きく変わりました。', 'Katanya Kuro sudah sampai di Yokohama, ya. Berawal dari perdagangan, Yokohama berubah besar.', 'I hear you arrived in Yokohama, Kuro. With trade as a catalyst, Yokohama changed greatly.'),
  ('中華街は天気をとわず観光客が多いです。本場の料理屋だけあって、香りもすばらしいですね。', 'Pecinan ramai wisatawan tanpa memandang cuaca. Sesuai kedai autentik, aromanya juga luar biasa, ya.', 'Chinatown has many tourists regardless of weather. True to an authentic eatery, the aroma is lovely too.'),
  ('また、いっしょに肉まんを食べましょう。', 'Lain kali, ayo makan bakpao daging bareng.', 'Let us eat steamed meat buns together next time.'),
 ],
 sign='アトムより', new=[],
 ask=[('Apa titik balik yang mengubah Yokohama?', 'What turning point changed Yokohama?', ['Perdagangan', 'Festival salju', 'Pabrik mobil'], ['Trade', 'Snow festival', 'The car factory']),
      ('Atum mengajak makan apa lain kali?', 'What does Atum want to eat together next time?', ['Bakpao daging', 'Miso katsu', 'Takoyaki'], ['Steamed meat buns', 'Miso katsu', 'Takoyaki'])],
 reply=('アトムさんへ', 'Jawab: Pecinan Chukagai bagaimana?', 'Answer: how is Yokohama Chinatown?',
        '中華街は、とてもにぎやかです。', ['中華街は、とてもいいです。', '肉まんが、おいしいです。'])),

dict(id='surat-yk2', limit='paw-198', stage=59, after='Yokohama tahap peta 3', sender='miko', place='Fukuoka',
 title=('Gudang Bata Merah', 'Red Brick Warehouse'),
 paras=[
  ('こんにちは。ミコです。', 'Halo. Saya Miko.', 'Hello. It is Miko.'),
  ('あかれんがの倉庫は建物からして芸術のようですね。横浜の海の写真を見るにつけて、かぞくを思い出します。', 'Gudang bata merah dilihat dari bangunannya saja seperti seni, ya. Setiap kali melihat foto laut Yokohama, saya teringat keluarga.', 'Judging even from the building, the red brick warehouse looks like art. Whenever I see photos of the Yokohama sea, I think of my family.'),
  ('会社では税金の問題をめぐって議論が始まりましたが、失敗の経験をふまえて、新しい計画を作りました。', 'Di kantor debat soal pajak dimulai, tapi dengan menimbang pengalaman gagal, kami buat rencana baru.', 'Debate over taxes began at work, yet taking past failure into account, we made a new plan.'),
 ],
 sign='ミコより', new=[],
 ask=[('Gudang bata merah seperti apa menurut Miko?', 'What does Miko compare the red brick warehouse to?', ['Seni', 'Menara TV', 'Stasiun kereta'], ['Art', 'The TV Tower', 'A train station']),
      ('Rencana baru dibuat dengan menimbang apa?', 'What was taken into account for the new plan?', ['Pengalaman gagal', 'Harga tiket', 'Jadwal liburan'], ['Past failure', 'Ticket prices', 'Vacation plans'])],
 reply=('ミコさんへ', 'Jawab: kamu sudah ke Gudang Bata Merah?', 'Answer: have you visited the Red Brick Warehouse?',
        'はい、行きました。', ['はい、見ました。', 'まだ行っていません。'])),

dict(id='surat-yk3', limit='paw-202', stage=60, after='Yokohama tahap peta 5', sender='ace', place='Hiroshima',
 title=('Taman Yamashita', 'Yamashita Park'),
 paras=[
  ('こんにちは。エースです。げんきですか。', 'Halo. Saya Ace. Apakah kamu sehat?', 'Hello. It is Ace. How are you?'),
  ('横浜は貿易の町にして、芸術の町でもありますね。実績にもとづいて、クロさんの計画も進んでいるそうですね。', 'Yokohama kota perdagangan sekaligus kota seni, ya. Katanya rencanamu juga maju berdasarkan rekam jejak.', 'Yokohama is both a trade city and an art city. I hear your plan is moving ahead based on track record too.'),
  ('山下公園の近くに住めるものなら、住んでみたいです。横浜湾岸の夜にはうつくしいものがあります。', 'Kalau memang bisa tinggal dekat Taman Yamashita, saya ingin coba. Malam di tepi teluk Yokohama punya pesona indah.', 'If I could live near Yamashita Park, I would love to try. There is something lovely about nights along the Yokohama bayfront.'),
 ],
 sign='エースより', new=[],
 ask=[('Yokohama disebut kota apa saja oleh Ace?', 'What two kinds of city does Ace call Yokohama?', ['Perdagangan dan seni', 'Industri dan salju', 'Kastil dan kuil'], ['Trade and art', 'Industry and snow', 'The castle and the shrine']),
      ('Ace ingin mencoba tinggal di dekat mana?', 'Where would Ace love to try living near?', ['Taman Yamashita', 'Bandara', 'Gunung'], ['Yamashita Park', 'The airport', 'The mountains'])],
 reply=('エースさんへ', 'Jawab: Taman Yamashita bagaimana?', 'Answer: how is Yamashita Park?',
        '山下公園は、とてもきれいです。', ['とてもきれいです。', '潮風が、きもちいいです。'])),

dict(id='surat-yk4', limit='paw-204', stage=61, after='Yokohama tahap peta 6', sender='mochi', place='Okayama',
 title=('Kabar cuaca teluk', 'Bay weather news'),
 paras=[
  ('こんにちは。モチです。', 'Halo. Saya Mochi.', 'Hello. It is Mochi.'),
  ('ニュースで暴風の警報が出て、クロさんのことが心配でなりません。', 'Di berita peringatan badai keluar, saya sangat khawatir soal Kuro.', 'A windstorm warning came on the news, and I cannot help worrying about you, Kuro.'),
  ('災害の後で、町の平穏を望んでやみません。救助の支援には感謝にたえませんね。', 'Setelah bencana, saya tiada henti mengharapkan ketenangan kota. Saya sungguh amat berterima kasih atas dukungan penyelamatan, ya.', 'After the disaster, I endlessly wish for peace in town. I am deeply grateful for the rescue support.'),
 ],
 sign='モチより', new=[],
 ask=[('Kenapa Mochi khawatir pada Kuro?', 'Why is Mochi worried about Kuro?', ['Ada peringatan badai', 'Kuro ketinggalan kereta', 'Kuro lupa tiket'], ['A storm warning came out', 'Kuro missed the train', 'Kuro forgot a ticket']),
      ('Apa yang diharapkan Mochi usai bencana?', 'What does Mochi wish for after the disaster?', ['Ketenangan kota', 'Salju lebat', 'Toko buka'], ['Peace in town', 'Heavy snow', 'Shops opening'])],
 reply=('モチさんへ', 'Jawab: kabari keadaanmu di Yokohama!', 'Answer: let Mochi know how you are in Yokohama!',
        'はい、げんきです。', ['はい、だいじょうぶです。', 'ありがとうございます。'])),

dict(id='surat-yk5', limit='paw-208', stage=62, after='Yokohama tahap peta 8', sender='atum', place='Kyoto',
 title=('Sejarah dan rapat', 'History and meetings'),
 paras=[
  ('こんにちは。アトムです。', 'Halo. Saya Atum.', 'Hello. It is Atum.'),
  ('横浜では長い調査のすえに、古い遺跡を見つけたそうですね。遺跡の展示のくふうは見る人をおどろかせずにはおきません。', 'Katanya di Yokohama, setelah survei panjang ditemukan situs purbakala tua, ya. Kiat kreatif pameran situsnya pasti membuat orang yang melihatnya takjub.', 'I hear old ruins were found in Yokohama after a long survey. The ingenuity of the ruins exhibit cannot fail to amaze those who see it.'),
  ('仕事では、合意のために少し妥協せざるをえませんでした。でも、合意なしで契約を撤回することはありえませんね。', 'Di kerja, demi kesepakatan kami terpaksa sedikit kompromi. Tapi mencabut kontrak tanpa kesepakatan itu mustahil.', 'At work, we had to compromise a bit for agreement. Still, withdrawing a contract without agreement is impossible.'),
 ],
 sign='アトムより', new=[],
 ask=[('Apa yang ditemukan setelah survei panjang?', 'What was found after the long survey?', ['Situs purbakala tua', 'Kapal baru', 'Buku lama'], ['Old historic ruins', 'A new ship', 'An old book']),
      ('Demi kesepakatan di kerja, apa yang terpaksa dilakukan?', 'What did Atum have to do for agreement at work?', ['Sedikit kompromi', 'Batal rapat', 'Pulang lebih awal'], ['Compromise a little', 'Cancel the meeting', 'Go home early'])],
 reply=('アトムさんへ', 'Jawab: apakah kamu suka museum sejarah?', 'Answer: do you like history museums?',
        'はい、好きです。', ['はい、とても好きです。', '遺跡は、おもしろいです。'])),

dict(id='surat-yk6', limit='paw-210', stage=63, after='Yokohama tahap peta 9', sender='miko', place='Nagoya',
 title=('Jalur kereta ibu kota', 'Capital rail lines'),
 paras=[
  ('こんにちは。ミコです。', 'Halo. Saya Miko.', 'Hello. It is Miko.'),
  ('横浜をかわきりに、首都圏の路線が拡大しましたね。新しい路線は会社のみならず、地域にも利益があります。', 'Dimulai dari Yokohama, jalur kereta ibu kota meluas, ya. Jalur baru itu menguntungkan tidak hanya perusahaan, melainkan juga daerah.', 'Starting in Yokohama, capital rail lines expanded. The new line benefits not only companies but the region too.'),
  ('交通網の成功は、地域の協力にほかなりません。環境の問題は首都圏にかぎったことではありませんね。', 'Sukses jaringan transit tak lain buah kerja sama daerah. Masalah lingkungan bukan cuma di ibu kota saja.', 'Transit success is none other than regional teamwork. Environmental issues are not limited to the capital region.'),
 ],
 sign='ミコより', new=[],
 ask=[('Dari kota mana jalur ibu kota mulai meluas?', 'From which city did capital rail lines start expanding?', ['Yokohama', 'Nagoya', 'Osaka'], ['Yokohama', 'Nagoya', 'Osaka']),
      ('Sukses jaringan transportasi adalah hasil apa?', 'What is the transit network success a result of?', ['Kerja sama daerah', 'Promosi besar', 'Harga murah'], ['Regional cooperation', 'Big publicity', 'Low prices'])],
 reply=('ミコさんへ', 'Jawab: jalur kereta di Yokohama bagaimana?', 'Answer: how are the rail lines in Yokohama?',
        '路線は、とても便利です。', ['とても便利です。', '横浜の電車は、便利です。'])),

dict(id='surat-yk7', limit='paw-214', stage=64, after='Yokohama tahap peta 11', sender='ace', place='Osaka',
 title=('Artikel majalah kota', 'City magazine article'),
 paras=[
  ('こんにちは。エースです。', 'Halo. Saya Ace.', 'Hello. It is Ace.'),
  ('横浜の記事が雑誌に掲載されるとのことです。宣伝が成功したとみえて、店に人が多いそうですね。', 'Katanya artikel Yokohama dimuat di majalah. Tampaknya promosi berhasil, tokonya jadi ramai orang, ya.', 'Word has it the Yokohama article will appear in a magazine. Apparently publicity worked and shops are busy.'),
  ('先週、横浜で受賞を皆で祝うことができて、うれしいかぎりです。見たかぎりでは、色彩もいちばんきれいでした。', 'Minggu lalu bisa merayakan penghargaan bersama di Yokohama, saya sungguh amat bahagia. Sejauh yang saya lihat, tata warnanya juga paling indah.', 'I am filled with utmost joy that we could celebrate the award together in Yokohama last week. From what I saw, the coloring was the prettiest too.'),
 ],
 sign='エースより', new=[],
 ask=[('Artikel Yokohama katanya akan dimuat di mana?', 'Where will the Yokohama article be published?', ['Di majalah', 'Di tiket', 'Di papan nama'], ['In a magazine', 'On a ticket', 'On a signboard']),
      ('Kenapa banyak orang datang ke toko?', 'Why are many people coming to the shop?', ['Tampaknya promosi sukses', 'Harganya gratis', 'Ada badai'], ['Apparently publicity worked', 'Everything is free', 'There is a storm'])],
 reply=('エースさんへ', 'Jawab: kamu sudah baca artikelnya?', 'Answer: have you read the article?',
        'はい、読みました。', ['まだ読んでいません。', 'あとで読みます。'])),

dict(id='surat-yk8', limit='paw-216', stage=65, after='Yokohama tahap peta 12', sender='bersama', place='Nagoya',
 title=('Sampai jumpa, Yokohama', 'Goodbye, Yokohama'),
 paras=[
  ('こんにちは。アトムとミコです。', 'Halo. Kami Atum dan Miko.', 'Hello. It is Atum and Miko.'),
  ('クロさん、横浜はどうでしたか。横浜へ来てからというもの、毎日が楽しくなったそうですね。', 'Kuro, Yokohama bagaimana? Katanya sejak datang ke Yokohama, setiap hari terus jadi menyenangkan, ya.', 'Kuro, how was Yokohama? We heard ever since coming to Yokohama, every day became fun.'),
  ('今日の宴会をかぎりに、横浜の仕事が終わるそうですね。故郷をはなれてこそ、かぞくが大切だと分かりますね。', 'Katanya dengan jamuan hari ini, kerja di Yokohama berakhir. Justru setelah merantau, baru terasa pentingnya keluarga.', "We heard your Yokohama work ends with today's banquet. Only after leaving home do you value family."),
  ('東京でも、がんばってください。', 'Di Tokyo juga, semangat terus ya.', 'Do your best in Tokyo too.'),
 ],
 sign='アトムとミコより', new=[],
 ask=[('Apa yang berakhir dengan jamuan hari ini?', "What ends with today's banquet?", ['Kerja di Yokohama', 'Liburan musim panas', 'Pameran seni'], ['Work in Yokohama', 'Summer break', 'The art exhibition']),
      ('Atum dan Miko menyemangati Kuro di kota mana?', 'In which city do Atum and Miko cheer Kuro on?', ['Tokyo', 'Osaka', 'Fukuoka'], ['Tokyo', 'Osaka', 'Fukuoka'])],
 reply=('アトムさん、ミコさんへ', 'Jawab: Yokohama bagaimana?', 'Answer: how was Yokohama?',
        '横浜は、たのしかったです。', ['横浜は、とてもよかったです。', 'ありがとうございました。'])),
]

from n2.ekstra_yokohama import EXTRA_LETTERS as _EXTRA_LETTERS
LETTERS_YOKOHAMA = sorted([*LETTERS_YOKOHAMA, *_EXTRA_LETTERS], key=lambda lt: int(lt['limit'].split('-')[1]))
