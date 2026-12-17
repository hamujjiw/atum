# Naskah 8 surat Tegami Shizuoka (bentuk sama dengan naskah_yokohama.py). Batasnya Paw terakhir tahap peta pemicunya;
# dipasang letters.py lewat compile_paw_letters(city='shizuoka') dan diperiksa dengan kamus Paw di n2/kegiatan_shizuoka.py.
# Id surat-sz1..sz8 supaya tidak bentrok dengan kota lain.

LETTERS_SHIZUOKA = [
dict(id='surat-sz1', limit='paw-172', stage=74, after='Shizuoka tahap peta 2', sender='atum', place='Nagoya',
 title=('Gunung Fuji dan Teh Hijau', 'Mount Fuji and Green Tea'),
 paras=[
  ('こんにちは。アトムです。げんきですか。', 'Halo. Saya Atum. Apakah kamu sehat?', 'Hello. It is Atum. How are you?'),
  ('クロさんは、静岡に着いたそうですね。静岡の景色はすばらしいにそういありません。', 'Katanya Kuro sudah sampai di Shizuoka, ya. Pemandangan di Shizuoka pasti luar biasa.', 'I hear you arrived in Shizuoka, Kuro. The scenery in Shizuoka must be wonderful.'),
  ('するがの夕日はことのほかきれいでした。言うまでもなく、新茶はおいしいですね。', 'Senja di Suruga di luar dugaan amat indah. Tanpa perlu dikatakan, teh panen baru itu enak, ya.', 'The sunset in Suruga was exceedingly pretty. Needless to say, new-season tea is tasty.'),
  ('しらいとの水は雪であるかのように白いです。また、いっしょに緑茶を飲みましょう。', 'Air Shiraito berwarna putih seakan salju. Lain kali, ayo minum teh hijau bareng.', 'The water at Shiraito is white as if snow. Let us drink green tea together next time.'),
 ],
 sign='アトムより', new=[],
 ask=[('Pemandangan apa di Suruga yang di luar dugaan indah?', 'What view in Suruga was exceedingly pretty?', ['Senja di Suruga', 'Lautan awan tebal', 'Salju di puncak'], ['The sunset in Suruga', 'A thick sea of clouds', 'Snow at the summit']),
      ('Atum mengajak minum apa bersama lain kali?', 'What does Atum want to drink together next time?', ['Teh hijau Shizuoka', 'Kopi hitam panas', 'Susu segar dingin'], ['Shizuoka green tea', 'Hot black coffee', 'Cold fresh milk'])],
 reply=('アトムさんへ', 'Jawab: kamu sudah minum teh panen baru Shizuoka?', 'Answer: have you tried Shizuoka new-season tea?',
        'はい、新茶を飲みました。', ['はい、とてもおいしかったです。', 'まだ飲んでいません。'])),

dict(id='surat-sz2', limit='paw-174', stage=75, after='Shizuoka tahap peta 3', sender='miko', place='Fukuoka',
 title=('Air Terjun dan Kastil Sunpu', 'Waterfalls and Sunpu Castle'),
 paras=[
  ('こんにちは。ミコです。', 'Halo. Saya Miko.', 'Hello. It is Miko.'),
  ('クロさんは滝に着くやいなや、写真をとりましたか。橋を渡るやいなや、清流が見えますね。', 'Kuro, apakah kamu langsung memotret begitu tiba di air terjun? Begitu melintasi jembatan, aliran jernih terlihat, ya.', 'Kuro, did you take photos the moment you reached the falls? The moment you cross the bridge, a clear stream appears.'),
  ('静岡は町をあげてお城を守りますね。とくがわのもとで、すんぷはにぎやかになりました。', 'Shizuoka menjaga kastil bersama seluruh kota, ya. Di bawah Tokugawa, Sunpu menjadi ramai.', 'The whole town in Shizuoka guards the castle. Under Tokugawa, Sunpu became lively.'),
  ('すんぷは宿場としての歴史もありますね。私も行ってみたいです。', 'Sunpu juga punya sejarah sebagai kota persinggahan, ya. Saya juga ingin mencoba pergi.', 'Sunpu also has a history as a post town. I want to try visiting too.'),
 ],
 sign='ミコより', new=[],
 ask=[('Apa yang langsung terlihat begitu melintasi jembatan?', 'What appears the moment you cross the bridge?', ['Aliran air jernih', 'Pasar ikan yang ramai', 'Kereta uap tua'], ['A clear stream', 'A busy fish market', 'An old steam train']),
      ('Di bawah naungan siapa Sunpu menjadi ramai?', 'Under whose rule did Sunpu become lively?', ['Tokugawa', 'Miko', 'Pedagang teh hijau'], ['Tokugawa', 'Miko', 'Green tea merchants'])],
 reply=('ミコさんへ', 'Jawab: kamu sudah melihat gerbang Kastil Sunpu?', 'Answer: have you seen the gate of Sunpu Castle?',
        'はい、城門を見ました。', ['はい、とても大きかったです。', 'まだ行っていません。'])),

dict(id='surat-sz3', limit='paw-178', stage=76, after='Shizuoka tahap peta 5', sender='ace', place='Hiroshima',
 title=('Pelabuhan Shimizu dan Panen', 'Shimizu Port and Harvest'),
 paras=[
  ('こんにちは。エースです。げんきですか。', 'Halo. Saya Ace. Apakah kamu sehat?', 'Hello. It is Ace. How are you?'),
  ('旬の魚をぬきにしては料理は作れませんね。春といわず秋といわず、市場はにぎやかです。', 'Tanpa ikan musiman, masakan tidak bisa dibuat, ya. Tak kenal semi maupun gugur, pasar tetap ramai.', 'Without seasonal fish, dishes cannot be made. Spring or autumn, the market stays lively.'),
  ('ひものならともかく、鮮魚は鮮度が大切です。静岡はお茶にとどまらず米も作りますね。', 'Ikan kering lain soal, kesegaran ikan segar sangat penting. Shizuoka tidak hanya menghasilkan teh, juga beras, ya.', 'Dried fish aside, freshness matters for fresh fish. Shizuoka grows rice, not just tea.'),
  ('今年のみかんは去年にもまして甘いです。', 'Jeruk mikan tahun ini bahkan lebih manis dari tahun lalu.', "This year's mikan are even sweeter than last year's."),
 ],
 sign='エースより', new=[],
 ask=[('Menurut Ace, apa yang penting untuk ikan segar?', 'According to Ace, what is important for fresh fish?', ['Kesegarannya', 'Harganya yang mahal', 'Ukuran kotaknya'], ['Its freshness', 'Its high price', 'The size of the box']),
      ('Bagaimana rasa jeruk mikan tahun ini?', "How do this year's mikan taste?", ['Lebih manis dari tahun lalu', 'Lebih pahit dari biasanya', 'Lebih keras saat dimakan'], ['Sweeter than last year', 'More bitter than usual', 'Harder to eat'])],
 reply=('エースさんへ', 'Jawab: kamu suka ikan segar atau jeruk mikan?', 'Answer: do you like fresh fish or mikan?',
        'どちらも好きです。', ['みかんが、とても好きです。', '清水の鮮魚は、おいしいです。'])),

dict(id='surat-sz4', limit='paw-180', stage=77, after='Shizuoka tahap peta 6', sender='mochi', place='Okayama',
 title=('Semenanjung Izu yang Indah', 'Beautiful Izu Peninsula'),
 paras=[
  ('こんにちは。モチです。', 'Halo. Saya Mochi.', 'Hello. It is Mochi.'),
  ('富士山を見つつ、まつばらを歩くのはいいですね。国をこえていずへ観光客が来ます。', 'Berjalan di hutan pinus sambil melihat Gunung Fuji pasti menyenangkan, ya. Melampaui batas negara, wisatawan datang ke Izu.', 'Walking the pine grove while viewing Mt. Fuji is nice. Beyond borders, tourists come to Izu.'),
  ('うれしいにつけ悲しいにつけ、海を見ます。冬ともなると、海辺は寒いですね。', 'Baik saat senang maupun sedih, saya memandang laut. Begitu masuk musim dingin, tepi laut menjadi dingin, ya.', 'Whether happy or sad, I watch the sea. Once winter arrives, the seaside gets cold.'),
  ('夏ともなると、いずの海辺はにぎやかです。', 'Begitu masuk musim panas, tepi laut Izu menjadi ramai.', 'Once summer arrives, the Izu shore is lively.'),
 ],
 sign='モチより', new=[],
 ask=[('Apa yang dilakukan Mochi saat senang maupun sedih?', 'What does Mochi do whether happy or sad?', ['Memandang laut', 'Mendaki gunung', 'Berbelanja di pasar'], ['Watch the sea', 'Climb the mountain', 'Shop at the market']),
      ('Kapan tepi laut Izu menjadi ramai?', 'When does the Izu seaside become lively?', ['Saat musim panas', 'Saat musim dingin', 'Saat hujan deras'], ['In summer', 'In winter', 'During heavy rain'])],
 reply=('モチさんへ', 'Jawab: kamu sudah berjalan-jalan di tepi laut Izu?', 'Answer: have you walked along the Izu seaside?',
        'はい、海辺を歩きました。', ['はい、海がとてもきれいでした。', 'まだ行っていません。'])),

dict(id='surat-sz5', limit='paw-184', stage=78, after='Shizuoka tahap peta 8', sender='atum', place='Osaka',
 title=('Onsen Atami dan Kota Musik', 'Atami Hot Springs and Music City'),
 paras=[
  ('こんにちは。アトムです。', 'Halo. Saya Atum.', 'Hello. It is Atum.'),
  ('熱海では湯船に入っては休みましたか。私はそうじやらじゅんびやらで毎日忙しいです。', 'Di Atami apakah kamu berulang kali berendam lalu istirahat? Saya sibuk setiap hari karena bersih-bersih, persiapan, dan lainnya.', 'In Atami, did you keep soaking in the tub and resting? I am busy every day with cleaning, prep, and more.'),
  ('はままつで笛をつくりあげましたね。私も次の音楽会でバイオリンをひいてみせます。', 'Di Hamamatsu kamu sudah menyelesaikan seruling sampai tuntas, ya. Saya juga pasti akan bermain biola di konser berikutnya.', 'You finished making a flute in Hamamatsu. I will definitely play the violin at the next concert too.'),
  ('今週は休みはおろか、きゅうけいもありません。早くはまなこへ行きたいです。', 'Minggu ini jangankan hari libur, istirahat pun tidak ada. Saya ingin cepat pergi ke Danau Hamana.', 'This week, let alone a day off, there is no break. I want to go to Lake Hamana soon.'),
 ],
 sign='アトムより', new=[],
 ask=[('Kenapa Atum sibuk setiap hari?', 'Why is Atum busy every day?', ['Bersih-bersih dan persiapan', 'Membuat seruling baru', 'Berendam di Atami'], ['Cleaning and preparation', 'Making a new flute', 'Soaking in Atami']),
      ('Atum bertekad memainkan apa di konser berikutnya?', 'What is Atum determined to play at the next concert?', ['Biola', 'Seruling melintang', 'Genderang taiko'], ['The violin', 'A transverse flute', 'A taiko drum'])],
 reply=('アトムさんへ', 'Jawab: bagaimana rasanya onsen di Atami?', 'Answer: how were the hot springs in Atami?',
        'とてもきもちよかったです。', ['熱海のおんせんは、よかったです。', 'また行きたいです。'])),

dict(id='surat-sz6', limit='paw-186', stage=79, after='Shizuoka tahap peta 9', sender='miko', place='Kyoto',
 title=('Danau Hamana dan Kereta Uap', 'Lake Hamana and the Steam Train'),
 paras=[
  ('こんにちは。ミコです。', 'Halo. Saya Miko.', 'Hello. It is Miko.'),
  ('はまなこでは、どの季節であれ水鳥がいますね。どんな渡り鳥であれ、静かに見ます。', 'Di Danau Hamana, musim apa pun ada burung air, ya. Burung migran apa pun, kita amati dengan tenang.', 'At Lake Hamana, whatever the season, there are waterbirds. Whatever the migratory bird, we watch quietly.'),
  ('私は踏切で待って、電車に乗りおくれました。列車が出てからではおそいですね。', 'Saya menunggu di perlintasan lalu ketinggalan kereta. Sudah terlambat kalau kereta sudah berangkat, ya.', 'Waiting at the crossing, I missed the train. It is too late once the train has left.'),
  ('機関車の汽笛をききそこないました。クロさんは機関車を見ましたか。', 'Saya terlewat mendengar peluit lokomotif. Kuro, apakah kamu sudah melihat lokomotifnya?', 'I missed hearing the locomotive whistle. Kuro, have you seen the locomotive?'),
 ],
 sign='ミコより', new=[],
 ask=[('Kapan burung air ada di Danau Hamana?', 'When are waterbirds at Lake Hamana?', ['Di musim apa pun', 'Hanya musim dingin', 'Hanya saat pagi'], ['In any season', 'Only in winter', 'Only in the morning']),
      ('Kenapa Miko ketinggalan kereta?', 'Why did Miko miss the train?', ['Menunggu di perlintasan kereta', 'Lupa membeli tiket kereta', 'Salah naik bus kota'], ['Waiting at the railroad crossing', 'Forgot to buy a train ticket', 'Took the wrong city bus'])],
 reply=('ミコさんへ', 'Jawab: kamu sudah melihat lokomotif uap Oigawa?', 'Answer: have you seen the Oigawa steam locomotive?',
        'はい、機関車を見ました。', ['はい、とても大きかったです。', 'まだ見ていません。'])),

dict(id='surat-sz7', limit='paw-190', stage=80, after='Shizuoka tahap peta 11', sender='ace', place='Kobe',
 title=('Kriya Pernis dan Bengkel', 'Lacquerware and the Workshop'),
 paras=[
  ('こんにちは。エースです。', 'Halo. Saya Ace.', 'Hello. It is Ace.'),
  ('漆塗りこそ日本の伝統ですね。今日こそふろしきを買います。', 'Seni pernis inilah tradisi sejati Jepang, ya. Hari inilah saya akan membeli kain pembungkus furoshiki.', "Lacquerware is truly Japan's tradition. Today of all days I will buy a furoshiki."),
  ('工場では安全じょう、車輪を確認します。この工具が使えないわけではありませんね。', 'Di pabrik, demi keamanan saya memeriksa roda. Bukannya perkakas ini tidak bisa dipakai, ya.', 'At the factory, for safety reasons I check the wheels. It is not that this tool cannot be used.'),
  ('今は遊んでいるばあいではありません。体力に気をつけてがんばってください。', 'Sekarang bukan waktunya bermain-main. Jaga staminamu dan semangat terus, ya.', 'Now is no time to be playing around. Take care of your stamina and do your best.'),
 ],
 sign='エースより', new=[],
 ask=[('Apa yang akan dibeli Ace hari ini?', 'What will Ace buy today?', ['Kain pembungkus furoshiki', 'Kendaraan roda dua', 'Sebuah cangkir teh'], ['A furoshiki wrapping cloth', 'A two-wheeler', 'A teacup']),
      ('Demi keamanan di pabrik, apa yang diperiksa Ace?', 'For safety at the factory, what does Ace check?', ['Roda', 'Jendela ruang kerja', 'Jadwal kereta'], ['The wheels', 'The workshop windows', 'The train schedule'])],
 reply=('エースさんへ', 'Jawab: apakah kamu sudah membeli perkakas pernis?', 'Answer: have you bought any lacquerware yet?',
        'はい、しっきを買いました。', ['はい、とてもきれいです。', 'まだ買っていません。'])),

dict(id='surat-sz8', limit='paw-192', stage=81, after='Shizuoka tahap peta 12', sender='mochi', place='Nagoya',
 title=('Sampai Jumpa, Shizuoka', 'Goodbye, Shizuoka'),
 paras=[
  ('こんにちは。モチです。', 'Halo. Saya Mochi.', 'Hello. It is Mochi.'),
  ('クロさん、静岡はどうでしたか。にわかあめもかまわず、たくさん歩いたそうですね。', 'Kuro, Shizuoka bagaimana? Katanya kamu banyak berjalan tanpa peduli hujan rintik mendadak, ya.', 'Kuro, how was Shizuoka? I hear you walked a lot without caring about the sudden shower.'),
  ('絵はがきの郵送は三日というところです。旅路はかならずしもらくではありませんね。', 'Pengiriman kartu pos bergambar kira-kira tiga hari. Perjalanan tidak selalu terasa mudah, ya.', 'Mailing the picture postcard takes roughly three days. A journey is not necessarily easy.'),
  ('よこはまでも、体を大切にがんばってください。', 'Di Yokohama juga, jaga kesehatan dan semangat terus, ya.', 'In Yokohama too, take care of yourself and do your best.'),
 ],
 sign='モチより', new=[],
 ask=[('Berapa lama kira-kira pengiriman kartu pos bergambar?', 'Roughly how long does mailing the picture postcard take?', ['Sekitar tiga hari', 'Sekitar dua minggu', 'Sekitar satu bulan'], ['Roughly three days', 'Roughly two weeks', 'Roughly one month']),
      ('Menurut Mochi, bagaimana sebuah perjalanan itu?', 'According to Mochi, what is a journey like?', ['Tidak selalu terasa mudah', 'Selalu terasa singkat', 'Selalu berjalan sendiri'], ['Not necessarily easy', 'Always feels short', 'Always done alone'])],
 reply=('モチさんへ', 'Jawab: bagaimana pengalamanmu di Shizuoka?', 'Answer: how was your experience in Shizuoka?',
        '静岡は、たのしかったです。', ['静岡は、とてもよかったです。', 'ありがとうございました。'])),
]

from n2.ekstra_shizuoka import EXTRA_LETTERS as _EXTRA_LETTERS
LETTERS_SHIZUOKA = sorted([*LETTERS_SHIZUOKA, *_EXTRA_LETTERS], key=lambda lt: int(lt['limit'].split('-')[1]))
