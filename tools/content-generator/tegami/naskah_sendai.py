# Naskah 8 surat Tegami Sendai (bentuk sama dengan naskah_tokyo.py dan naskah_shizuoka.py). Batasnya Paw terakhir
# tahap peta pemicunya; dipasang letters.py lewat compile_paw_letters(city='sendai') dan diperiksa dengan kamus Paw
# di n2/kegiatan_sendai.py. Id surat-sd1..sd8 supaya tidak bentrok dengan kota lain.

LETTERS_SENDAI = [
dict(id='surat-sd1', limit='paw-244', stage=82, after='Sendai tahap peta 2', sender='atum', place='Tokyo',
 title=('Tiba di Sendai dan Jalan Aoba', 'Arriving in Sendai and Aoba-dori'),
 paras=[
  ('こんにちは。アトムです。げんきですか。', 'Halo. Saya Atum. Apakah kamu sehat?', 'Hello. It is Atum. How are you?'),
  ('クロさんは、仙台に着いたそうですね。青葉というものは人の心をおだやかにします。', 'Katanya Kuro sudah sampai di Sendai, ya. Daun muda hijau itu membuat hati terasa tenang.', 'I hear you arrived in Sendai, Kuro. Fresh green leaves make the heart feel calm.'),
  ('春といえども、仙台の朝は寒いですね。みやぎでは、昔ながらにみそを作り続けているそうです。', 'Walau sudah musim semi, pagi di Sendai tetap dingin, ya. Katanya di Miyagi, miso terus dibuat dengan cara lama.', 'Even in spring, Sendai mornings feel cold. I hear Miyagi keeps making miso in the traditional way.'),
  ('牛たんは仙台の有名な食べ物といってもいいです。また、いっしょにずんだも食べましょう。', 'Gyutan boleh dibilang makanan terkenal di Sendai. Lain kali, ayo makan zunda juga bersama.', 'You could say gyutan is a famed Sendai dish. Let us eat zunda together next time too.'),
 ],
 sign='アトムより', new=[],
 ask=[('Apa yang disebut Atum membuat hati terasa tenang?', 'What does Atum say makes the heart feel calm?', ['Daun muda hijau', 'Hujan musim dingin', 'Kereta pagi hari'], ['Fresh green leaves', 'Winter rain', 'The morning train']),
      ('Makanan apa yang boleh dibilang terkenal di Sendai?', 'Which food does Atum say is famously from Sendai?', ['Gyutan', 'Sup ramen miso', 'Kue ikan kukus'], ['Gyutan', 'Miso ramen soup', 'Steamed fish cake'])],
 reply=('アトムさんへ', 'Jawab: kamu sudah mencoba gyutan di Sendai?', 'Answer: have you tried gyutan in Sendai?',
        'はい、牛たんを食べました。', ['はい、とてもおいしかったです。', 'まだ食べていません。'])),

dict(id='surat-sd2', limit='paw-246', stage=83, after='Sendai tahap peta 3', sender='miko', place='Fukuoka',
 title=('Kuliner Sendai dan Teluk Matsushima', 'Sendai Cuisine and Matsushima Bay'),
 paras=[
  ('こんにちは。ミコです。', 'Halo. Saya Miko.', 'Hello. It is Miko.'),
  ('炭火で焼く牛たんは、特別な味といってもいいですね。ずんだは甘いというか、さわやかな味ですか。', 'Gyutan panggang arang boleh dibilang punya rasa istimewa, ya. Apakah zunda itu manis, atau tepatnya bercita rasa segar?', 'Charcoal-grilled gyutan has a special taste. Is zunda sweet, or rather fresh in flavor?'),
  ('松島が人気なのは、おどろくにあたりません。朝の光は松島の海とあいまってすばらしいです。', 'Matsushima sangat populer, itu tidak mengherankan. Cahaya pagi berpadu dengan laut Matsushima amat memukau.', 'Matsushima being popular is no surprise at all. Morning light pairs with the Matsushima sea magnificently.'),
  ('ゆうらんせんは安全なので、心配するにあたりません。私も松島の小島を見てみたいです。', 'Kapal wisata itu aman, jadi tidak perlu khawatir. Saya juga ingin melihat pulau-pulau kecil di Matsushima.', 'The sightseeing boat is safe, so there is no need to worry. I want to see the Matsushima islets too.'),
 ],
 sign='ミコより', new=[],
 ask=[('Apa yang berpadu dengan laut Matsushima sehingga amat memukau?', 'What combines with the Matsushima sea to look magnificent?', ['Cahaya pagi', 'Kabut tebal malam', 'Salju awal musim'], ['Morning light', 'Thick night fog', 'Early season snow']),
      ('Kenapa tidak perlu khawatir saat naik kapal wisata?', 'Why is there no need to worry when riding the sightseeing boat?', ['Kapal wisata itu aman', 'Air lautnya selalu hangat', 'Perjalanannya hanya sebentar'], ['The sightseeing boat is safe', 'The seawater is always warm', 'The trip is only brief'])],
 reply=('ミコさんへ', 'Jawab: kamu sudah pergi ke Teluk Matsushima?', 'Answer: have you visited Matsushima Bay?',
        'はい、松島へ行きました。', ['はい、海がとてもきれいでした。', 'まだ行っていません。'])),

dict(id='surat-sd3', limit='paw-250', stage=84, after='Sendai tahap peta 5', sender='ace', place='Hiroshima',
 title=('Musim Tohoku dan Kastil Aoba', 'Tohoku Seasons and Aoba Castle'),
 paras=[
  ('こんにちは。エースです。げんきですか。', 'Halo. Saya Ace. Apakah kamu sehat?', 'Hello. It is Ace. How are you?'),
  ('雨がやんだかやまないかのうちに、空に虹が出たそうですね。窓をあけたかあけないかのうちに、霜が見えました。', 'Katanya baru saja hujan berhenti, pelangi langsung muncul di langit, ya. Baru saja saya membuka jendela, embun beku langsung terlihat.', 'I hear a rainbow appeared the moment the rain stopped. Hardly had I opened the window when frost showed.'),
  ('だての歴史をはいけいに、仙台の文化が有名になりました。青葉山をはいけいに、まさむねの写真をとりましたか。', 'Berlatar sejarah klan Date, budaya Sendai menjadi terkenal. Apakah kamu memotret Masamune berlatar Gunung Aoba?', 'Against Date history, Sendai culture became famous. Did you take a photo of Masamune with Mt. Aoba behind?'),
  ('祭りの開催にさきんじて、かぶととよろいが見られます。歴史のじじつにそくして、刀の展示を見に行きましょう。', 'Sebelum festival digelar, helm dan zirah sudah bisa dilihat. Ayo kita lihat pameran pedang yang berdasar fakta sejarah.', 'Ahead of the festival, the helmet and armor can already be seen. Let us visit the sword exhibit based on historic facts.'),
 ],
 sign='エースより', new=[],
 ask=[('Apa yang muncul di langit tepat setelah hujan berhenti?', 'What appeared in the sky right after the rain stopped?', ['Pelangi', 'Bintang jatuh', 'Awan gelap'], ['A rainbow', 'A shooting star', 'Dark clouds']),
      ('Apa yang sudah bisa dilihat sebelum festival digelar?', 'What can be seen ahead of the festival?', ['Helm dan zirah samurai', 'Keramik teh hijau', 'Lukisan pelabuhan tua'], ['A samurai helmet and armor', 'Green tea ceramics', 'Paintings of an old port'])],
 reply=('エースさんへ', 'Jawab: kamu sudah memotret patung di Gunung Aoba?', 'Answer: have you taken photos at Mt. Aoba?',
        'はい、写真をとりました。', ['はい、とてもよかったです。', 'まだ行っていません。'])),

dict(id='surat-sd4', limit='paw-252', stage=85, after='Sendai tahap peta 6', sender='mochi', place='Okayama',
 title=('Rumah Tradisional dan Gunung Zao', 'Traditional Homes and Mt. Zao'),
 paras=[
  ('こんにちは。モチです。', 'Halo. Saya Mochi.', 'Hello. It is Mochi.'),
  ('帯をふくめて、着物のじゅんびは終わりましたか。去年にひきつづき、今年も和室でお茶を飲みます。', 'Termasuk obi, apakah persiapan kimono sudah selesai? Melanjutkan tahun lalu, tahun ini saya minum teh di ruang gaya Jepang.', 'Including the obi, is your kimono prep finished? Continuing from last year, I will drink tea in the Japanese-style room.'),
  ('蔵王の山はきれいな景色にことかきません。東北は季節ごとの自然の魅力にことかきませんね。', 'Gunung Zao tidak pernah kekurangan pemandangan indah. Tohoku juga tidak pernah kurang pesona alam tiap musim, ya.', 'Mt. Zao is never short of pretty scenery. Tohoku is never short of seasonal natural charm either.'),
  ('蔵王にしてはじめて、そのすばらしい景色が見られます。蔵王で毎日雪がふってはかないませんね。', 'Hanya di Gunung Zao pemandangan indah itu bisa dilihat. Saya tidak sanggup kalau di Zao turun salju setiap hari, ya.', 'Only at Mt. Zao can you see such splendid views. I could not stand it if snow fell at Zao every day.'),
 ],
 sign='モチより', new=[],
 ask=[('Di mana Mochi akan minum teh tahun ini?', 'Where will Mochi drink tea this year?', ['Di ruang gaya Jepang', 'Di stasiun kereta api', 'Di tepi pasar ikan'], ['In a Japanese-style room', 'At the train station', 'Beside the fish market']),
      ('Apa yang tidak sanggup dihadapi Mochi di Gunung Zao?', 'What could Mochi not stand at Mt. Zao?', ['Turun salju setiap hari', 'Matahari terbit terlalu pagi', 'Pemandangan bukit hijau'], ['Snow falling every day', 'The sun rising too early', 'Views of green hills'])],
 reply=('モチさんへ', 'Jawab: kamu ingin melihat pemandangan Gunung Zao?', 'Answer: do you want to see the scenery at Mt. Zao?',
        'はい、行ってみたいです。', ['はい、見てみたいです。', 'もう行きました。'])),

dict(id='surat-sd5', limit='paw-256', stage=86, after='Sendai tahap peta 8', sender='atum', place='Osaka',
 title=('Geologi Zao dan Semangat Belajar', 'Zao Geology and Love of Study'),
 paras=[
  ('こんにちは。アトムです。', 'Halo. Saya Atum.', 'Hello. It is Atum.'),
  ('鉱泉の報告を書きおえましたか。私は昨日、軟水と硬水を調べおえました。', 'Apakah kamu sudah selesai menulis laporan mata air mineral? Kemarin saya selesai memeriksa air lunak dan air sadah.', 'Did you finish writing the mineral spring report? Yesterday I finished examining soft and hard water.'),
  ('職人の木彫りの写真をみかえしました。辞典がいかに便利かよく分かりました。', 'Saya melihat kembali foto ukiran kayu perajin. Saya paham benar betapa praktisnya kamus referensi.', 'I looked back at photos of artisan wood carvings. I realized how handy a dictionary is.'),
  ('毎日の努力がいかに大切か分かりますね。せっかくの休みなので、ゆっくり休んでください。', 'Saya mengerti betapa pentingnya usaha setiap hari, ya. Mumpung hari libur, istirahatlah dengan santai.', 'I understand how vital daily effort is. Since it is a precious day off, please rest calmly.'),
 ],
 sign='アトムより', new=[],
 ask=[('Apa yang selesai diperiksa Atum kemarin?', 'What did Atum finish examining yesterday?', ['Air lunak dan air sadah', 'Jadwal kereta ke Tokyo', 'Harga kamus bahasa Jepang'], ['Soft water and hard water', 'The train schedule to Tokyo', 'The price of a Japanese dictionary']),
      ('Foto apa yang dilihat kembali oleh Atum?', 'What photos did Atum look back at?', ['Ukiran kayu perajin', 'Kapal wisata Matsushima', 'Langit malam Tanabata'], ['Artisan wood carvings', 'The Matsushima tour boat', 'The Tanabata night sky'])],
 reply=('アトムさんへ', 'Jawab: kamu sering memakai kamus saat belajar?', 'Answer: do you often use a dictionary when studying?',
        'はい、よく使います。', ['はい、とても便利です。', 'ときどき使います。'])),

dict(id='surat-sd6', limit='paw-258', stage=87, after='Sendai tahap peta 9', sender='miko', place='Kyoto',
 title=('Boneka Kokeshi dan Perpustakaan', 'Kokeshi Dolls and the Library'),
 paras=[
  ('こんにちは。ミコです。', 'Halo. Saya Miko.', 'Hello. It is Miko.'),
  ('このこけしの思い出はけっして忘れません。手作業の努力はけっしてむだではありませんね。', 'Kenangan boneka kokeshi ini tidak akan pernah saya lupakan. Usaha pengerjaan tangan tidak pernah sia-sia, ya.', 'I will never forget this kokeshi doll memory. The effort of handwork is never wasted.'),
  ('えつらんしつは静かだとおもいきや、人が多いそうです。あしたは資料室が休みだとか。', 'Dikira ruang baca sepi, ternyata banyak orang, ya. Katanya besok ruang dokumentasi sedang tutup.', 'I expected a quiet reading room, yet it is full of people. I heard the reference room is closed tomorrow.'),
  ('この書籍は貸出できないとか。クロさんも、よい本を見つけましたか。', 'Katanya buku ini tidak bisa dipinjam keluar. Kuro, apakah kamu juga menemukan buku yang bagus?', 'I heard this book cannot be checked out. Kuro, did you find a good book too?'),
 ],
 sign='ミコより', new=[],
 ask=[('Bagaimana keadaan ruang baca menurut kabar yang didengar Miko?', 'What is the reading room like according to Miko?', ['Ternyata banyak orang', 'Sepi tanpa pengunjung', 'Sedang direnovasi besar'], ['It is full of people', 'Quiet with no visitors', 'Under major renovation']),
      ('Ruang mana yang kabarnya tutup besok?', 'Which room is reportedly closed tomorrow?', ['Ruang dokumentasi', 'Toko boneka kokeshi', 'Stasiun utama Sendai'], ['The reference room', 'The kokeshi doll shop', 'Sendai main station'])],
 reply=('ミコさんへ', 'Jawab: kamu suka membaca di perpustakaan?', 'Answer: do you like reading at the library?',
        'はい、とても好きです。', ['はい、好きです。', '図書館は静かです。'])),

dict(id='surat-sd7', limit='paw-262', stage=88, after='Sendai tahap peta 11', sender='ace', place='Shizuoka',
 title=('Sastra Kampus dan Kesehatan', 'Campus Literature and Health'),
 paras=[
  ('こんにちは。エースです。', 'Halo. Saya Ace.', 'Hello. It is Ace.'),
  ('この著作は多くの人に読まれるものとおもわれます。文芸の本を読まないようでは、感想文は書けませんね。', 'Karya ini diperkirakan dibaca banyak orang. Kalau tidak membaca buku sastra, kita tidak bisa menulis karangan kesan, ya.', 'This work is thought to be read by many people. If you skip reading literature, you cannot write a book report.'),
  ('膝が痛いときは、外を走るべきではありません。胃腸のため、夜おそくにたくさん食べるべきではありませんね。', 'Saat lutut sakit, sebaiknya tidak berlari di luar. Demi lambung dan usus, sebaiknya tidak makan banyak larut malam, ya.', 'When your knee hurts, you should not run outside. For your stomach, you should not eat a lot late at night.'),
  ('冬となっては、朝はとても寒いです。体をこわしてまで、お金をかせぐ必要はありません。', 'Begitu masuk musim dingin, pagi terasa sangat dingin. Tidak perlu sampai merusak tubuh demi mencari uang.', 'Now that it is winter, mornings are very cold. There is no need to ruin your health just to earn money.'),
 ],
 sign='エースより', new=[],
 ask=[('Saat lutut sakit, apa yang sebaiknya tidak dilakukan?', 'When your knee hurts, what should you not do?', ['Berlari di luar', 'Minum air hangat', 'Membaca buku sastra'], ['Run outside', 'Drink warm water', 'Read literature books']),
      ('Demi lambung dan usus, apa saran Ace?', 'What does Ace advise for your stomach?', ['Tidak makan banyak larut malam', 'Tidur di ruang baca', 'Berangkat sebelum matahari terbit'], ['Do not eat a lot late at night', 'Sleep in the reading room', 'Leave before sunrise'])],
 reply=('エースさんへ', 'Jawab: apakah kamu menjaga kesehatan tubuh setiap hari?', 'Answer: do you take care of your health every day?',
        'はい、気をつけています。', ['はい、げんきです。', 'ありがとうございます。'])),

dict(id='surat-sd8', limit='paw-264', stage=89, after='Sendai tahap peta 12', sender='mochi', place='Yokohama',
 title=('Tanabata dan Empat Kota N2', 'Tanabata and the Four N2 Cities'),
 paras=[
  ('こんにちは。モチです。', 'Halo. Saya Mochi.', 'Hello. It is Mochi.'),
  ('クロさん、仙台が終わりましたね。静岡、横浜、東京、仙台の四つの町を最後までがんばりましたね。皆でおいわいしましょう。', 'Kuro, perjalanan di Sendai sudah selesai, ya. Kamu berjuang sampai akhir di empat kota: Shizuoka, Yokohama, Tokyo, dan Sendai. Selamat, mari kita rayakan bersama!', 'Kuro, you have finished Sendai. You kept going to the end across all four cities: Shizuoka, Yokohama, Tokyo, and Sendai. Congratulations, let us celebrate together!'),
  ('手紙にかえて、たんざくに願いを書きました。それにしても、七夕はにぎやかで、天の川は本当にきれいです。', 'Sebagai ganti surat, saya menulis harapan di tanzaku. Meski begitu, Tanabata meriah, dan Bima Sakti sungguh indah.', 'In place of a letter, I wrote a wish on a tanzaku strip. Still, Tanabata is lively, and the Milky Way is truly gorgeous.'),
  ('達成感で胸がいっぱいです。みんなのきずなと毎日の努力に、感謝のかぎりです。', 'Dada terasa penuh rasa pencapaian. Saya sungguh amat bersyukur atas ikatan kita semua dan usaha setiap hari.', 'My chest is full of a sense of achievement. I am deeply grateful for everyone\'s bond and daily effort.'),
 ],
 sign='モチより', new=[],
 ask=[('Empat kota N2 mana saja yang telah diselesaikan Kuro?', 'Which four N2 cities has Kuro completed?', ['Shizuoka, Yokohama, Tokyo, dan Sendai', 'Fukuoka, Hiroshima, Okayama, dan Kobe', 'Osaka, Kyoto, Nagoya, dan Sendai'], ['Shizuoka, Yokohama, Tokyo, and Sendai', 'Fukuoka, Hiroshima, Okayama, and Kobe', 'Osaka, Kyoto, Nagoya, and Sendai']),
      ('Mochi menulis harapannya di mana sebagai ganti surat?', 'Where did Mochi write a wish in place of a letter?', ['Di kertas harapan tanzaku', 'Di papan pengumuman stasiun', 'Di sampul buku kamus'], ['On a tanzaku wish strip', 'On the station notice board', 'On a dictionary cover'])],
 reply=('モチさんへ', 'Jawab: bagaimana perasaanmu setelah menuntaskan semua kota N2?', 'Answer: how do you feel after finishing all four N2 cities?',
        'とてもうれしいです。', ['達成感で胸がいっぱいです。', 'ありがとうございました。'])),
]

from n2.ekstra_sendai import EXTRA_LETTERS as _EXTRA_LETTERS
LETTERS_SENDAI = sorted([*LETTERS_SENDAI, *_EXTRA_LETTERS], key=lambda lt: int(lt['limit'].split('-')[1]))
