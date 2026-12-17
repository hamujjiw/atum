# Naskah 8 surat Tegami Nagoya (bentuk sama dengan naskah_kyoto.py). Batasnya Paw terakhir tahap peta pemicunya;
# dipasang letters.py lewat compile_paw_letters(city='nagoya') dan diperiksa dengan kamus Paw di n3/kegiatan_nagoya.py.
# Id surat-ng1..ng8 supaya tidak bentrok dengan kota lain (surat-o*, surat-os*, surat-q*, surat-k*, surat-h*).

LETTERS_NAGOYA = [
dict(id='surat-ng1', limit='paw-148', stage=50, after='Nagoya tahap peta 2', sender='atum', place='Osaka',
 title=('Kastil Nagoya', 'Nagoya Castle'),
 paras=[
  ('こんにちは。アトムです。げんきですか。', 'Halo. Saya Atum. Apakah kamu sehat?', 'Hello. It is Atum. How are you?'),
  ('クロさんは、名古屋に着いたそうですね。名古屋といえばしゃちほこです。', 'Katanya Kuro sudah sampai di Nagoya, ya. Kalau bicara Nagoya, ya shachihoko.', 'I hear you got to Nagoya, Kuro. Speaking of Nagoya, it has to be the shachihoko.'),
  ('しゃちほこというのはお城の上にある魚です。名古屋城はにほんじんにかぎらず外国人にも人気があります。', 'Shachihoko itu ikan di atas kastil. Kastil Nagoya disukai bukan cuma orang Jepang, tapi juga orang asing.', 'A shachihoko is the fish on top of the castle. Nagoya Castle is popular not just with Japanese people but with foreigners too.'),
  ('また、いっしょに行きましょう。', 'Lain kali, ayo pergi bareng.', 'Let us go together next time.'),
 ],
 sign='アトムより', new=[],
 ask=[('Kalau bicara Nagoya, apa yang terkenal?', 'What is Nagoya famous for?', ['Shachihoko', 'Takoyaki', 'Rusa'], ['The shachihoko', 'Takoyaki', 'Deer']),
      ('Shachihoko ada di mana?', 'Where is the shachihoko?', ['Di atas kastil', 'Di sungai', 'Di stasiun'], ['On top of the castle', 'In the river', 'At the station'])],
 reply=('アトムさんへ', 'Jawab: kastilnya bagaimana?', 'Answer: how is the castle?',
        '名古屋城は、とてもいいです。', ['名古屋城は、大きいです。', 'とてもいいです。'])),

dict(id='surat-ng2', limit='paw-150', stage=51, after='Nagoya tahap peta 3', sender='miko', place='Fukuoka',
 title=('Salju di Fukuoka', 'Snow in Fukuoka'),
 paras=[
  ('こんにちは。ミコです。', 'Halo. Saya Miko.', 'Hello. It is Miko.'),
  ('ふくおかは、予報にはんして、雪が積もりました。吹雪が続くかぎり、バスは走りません。', 'Di Fukuoka, berlawanan dengan ramalan, salju menumpuk. Selama badai salju berlanjut, bus tidak jalan.', 'In Fukuoka, contrary to the forecast, snow piled up. As long as the blizzard lasts, the buses will not run.'),
  ('クロさんは、あつたじんぐうで心をこめていのりましたか。', 'Kuro, kamu sudah berdoa sepenuh hati di Kuil Atsuta?', 'Kuro, did you pray with all your heart at Atsuta Shrine?'),
 ],
 sign='ミコより', new=[],
 ask=[('Apa yang terjadi di Fukuoka?', 'What happened in Fukuoka?', ['Salju menumpuk', 'Panas sekali', 'Ada festival'], ['Snow piled up', 'Very hot', "There's a festival"]),
      ('Kapan bus tidak jalan?', "When don't the buses run?", ['Selama badai salju', 'Tiap pagi', 'Hari Minggu'], ['During the blizzard', 'Every morning', 'On Sundays'])],
 reply=('ミコさんへ', 'Jawab: sudah berdoa di Kuil Atsuta?', 'Answer: did you pray at Atsuta Shrine?',
        'はい、いのりました。', ['はい、心をこめていのりました。', 'まだです。'])),

dict(id='surat-ng3', limit='paw-154', stage=52, after='Nagoya tahap peta 5', sender='ace', place='Hiroshima',
 title=('Makanan Nagoya', 'Nagoya food'),
 paras=[
  ('こんにちは。エースです。げんきですか。', 'Halo. Saya Ace. Apakah kamu sehat?', 'Hello. It is Ace. How are you?'),
  ('名古屋のみそカツは、どうでしたか。みそカツはおいしいはんめん、カロリーが多いです。', 'Miso katsu Nagoya bagaimana? Miso katsu enak, tapi kalorinya banyak.', 'How was the miso katsu in Nagoya? Miso katsu is tasty, but it has lots of calories.'),
  ('高い店で買うくらいなら、おおすで買うほうがいいです。おおすは安いばかりか、種類も多いです。', 'Daripada beli di toko mahal, mending beli di Osu. Osu bukan cuma murah, pilihannya juga banyak.', 'Better to buy in Osu than at a pricey shop. Osu is not just cheap, it has lots of choice too.'),
 ],
 sign='エースより', new=[],
 ask=[('Kata Ace, miso katsu bagaimana?', 'What does Ace say about miso katsu?', ['Enak tapi kalorinya banyak', 'Pedas sekali', 'Murah sekali'], ['Tasty but high in calories', 'Very spicy', 'Very cheap']),
      ('Lebih baik belanja di mana?', 'Where is it better to shop?', ['Osu', 'Toko mahal', 'Bandara'], ['Osu', 'A pricey shop', 'The airport'])],
 reply=('エースさんへ', 'Jawab: miso katsu bagaimana?', 'Answer: how was the miso katsu?',
        'みそカツは、おいしかったです。', ['おいしかったです。', 'とてもおいしかったです。'])),

dict(id='surat-ng4', limit='paw-156', stage=53, after='Nagoya tahap peta 6', sender='mochi', place='Okayama',
 title=('Acara TV', 'A TV show'),
 paras=[
  ('こんにちは。モチです。', 'Halo. Saya Mochi.', 'Hello. It is Mochi.'),
  ('クロさんがテレビの番組によばれたとは、おどろきました。', 'Tidak menyangka Kuro diundang ke acara TV.', 'I could not believe you were invited to a TV show, Kuro.'),
  ('この番組は大人むけですね。番組に出演するにしろしないにしろ、れんらくをください。', 'Acara ini untuk orang dewasa, ya. Tampil atau tidak, kabari saya.', 'This show is for adults. Whether you are on it or not, let me know.'),
 ],
 sign='モチより', new=[],
 ask=[('Apa yang mengejutkan Mochi?', 'What surprised Mochi?', ['Kuro diundang ke acara TV', 'Kuro pindah', 'Kuro sakit'], ['Kuro was invited to a TV show', 'Kuro moved', 'Kuro was sick']),
      ('Acara itu untuk siapa?', 'Who is the show for?', ['Orang dewasa', 'Anak-anak', 'Turis'], ['Adults', 'Kids', 'Tourists'])],
 reply=('モチさんへ', 'Jawab: kamu tampil di acara itu?', 'Answer: are you on the show?',
        'はい、出演します。', ['いいえ、出演しません。', 'はい、します。'])),

dict(id='surat-ng5', limit='paw-160', stage=54, after='Nagoya tahap peta 8', sender='atum', place='Osaka',
 title=('Pabrik mobil', 'The car factory'),
 paras=[
  ('こんにちは。アトムです。', 'Halo. Saya Atum.', 'Hello. It is Atum.'),
  ('クロさんは、工場で働いているそうですね。愛知県は車の輸出において一番です。', 'Katanya Kuro kerja di pabrik, ya. Prefektur Aichi nomor satu dalam ekspor mobil.', 'I hear you work at a factory, Kuro. Aichi is number one in car exports.'),
  ('私は、忙しくて、旅行どころではありません。でも、未来の電車が完成しつつありますね。', 'Saya terlalu sibuk, bukan saatnya jalan-jalan. Tapi kereta masa depan sedang menuju selesai, ya.', 'I am too busy for a trip. But the train of the future is nearing completion.'),
 ],
 sign='アトムより', new=[],
 ask=[('Aichi nomor satu dalam hal apa?', 'What is Aichi number one in?', ['Ekspor mobil', 'Pariwisata', 'Pertanian'], ['Car exports', 'Tourism', 'Farming']),
      ('Kenapa Atum tidak jalan-jalan?', 'Why is Atum not traveling?', ['Terlalu sibuk', 'Lagi sakit', 'Tidak punya uang'], ['Too busy', 'Sick', 'No money'])],
 reply=('アトムさんへ', 'Jawab: pekerjaanmu bagaimana?', 'Answer: how is your work?',
        '工場の仕事は、たのしいです。', ['たのしいです。', '少し忙しいです。'])),

dict(id='surat-ng6', limit='paw-162', stage=55, after='Nagoya tahap peta 9', sender='miko', place='Fukuoka',
 title=('Akuarium', 'The Aquarium'),
 paras=[
  ('こんにちは。ミコです。', 'Halo. Saya Miko.', 'Hello. It is Miko.'),
  ('ふくおかの水族館で、シャチの大きなジャンプでぼうしが落ちそうになりました。', 'Di akuarium Fukuoka, lompatan besar orca hampir menjatuhkan topi saya.', "At the aquarium in Fukuoka, the orca's big jump almost knocked my hat off."),
  ('深い所の魚は見づらいです。クロさんは、名古屋の水族館に行きましたか。', 'Ikan laut dalam susah dilihat. Kuro, kamu sudah ke akuarium Nagoya?', 'Deep-sea fish are hard to see. Kuro, have you been to the Nagoya aquarium?'),
 ],
 sign='ミコより', new=[],
 ask=[('Apa yang hampir jatuh?', 'What almost fell?', ['Topi', 'Tas', 'Ponsel'], ['A hat', 'Bag', 'A phone']),
      ('Ikan laut dalam bagaimana?', 'What are the deep-sea fish like?', ['Susah dilihat', 'Besar sekali', 'Merah'], ['Hard to see', 'Very big', 'Red'])],
 reply=('ミコさんへ', 'Jawab: sudah ke akuarium?', 'Answer: have you been to the aquarium?',
        'はい、行きました。', ['いいえ、まだです。', 'まだ行っていません。'])),

dict(id='surat-ng7', limit='paw-166', stage=56, after='Nagoya tahap peta 11', sender='ace', place='Hiroshima',
 title=('Pertandingan bisbol', 'The baseball game'),
 paras=[
  ('こんにちは。エースです。', 'Halo. Saya Ace.', 'Hello. It is Ace.'),
  ('ドラゴンズは得点が多いにもかかわらず、負けました。でも、彼は最後まで投げぬきました。', 'Meski skornya banyak, Dragons kalah. Tapi dia melempar sampai tuntas.', 'Despite scoring a lot, the Dragons lost. But he pitched to the very end.'),
  ('勝つか負けるかにかかわらず、ファンはドラゴンズをおうえんします。', 'Menang atau kalah, penggemar tetap mendukung Dragons.', 'Win or lose, the fans cheer for the Dragons.'),
 ],
 sign='エースより', new=[],
 ask=[('Dragons menang atau kalah?', 'Did the Dragons win or lose?', ['Kalah', 'Menang', 'Seri'], ['Lost', 'Won', 'Tied']),
      ('Penggemar bagaimana?', 'What do the fans do?', ['Tetap mendukung', 'Pulang', 'Marah'], ['Keep cheering', 'Go home', 'To be angry'])],
 reply=('エースさんへ', 'Jawab: kamu suka bisbol?', 'Answer: do you like baseball?',
        'はい、野球が好きです。', ['好きです。', 'はい、好きです。'])),

dict(id='surat-ng8', limit='paw-168', stage=57, after='Nagoya tahap peta 12', sender='bersama', place='Osaka',
 title=('Sampai jumpa, Nagoya', 'Goodbye, Nagoya'),
 paras=[
  ('こんにちは。アトムとミコです。', 'Halo. Kami Atum dan Miko.', 'Hello. It is Atum and Miko.'),
  ('クロさん、名古屋は、どうでしたか。', 'Kuro, Nagoya bagaimana?', 'Kuro, how was Nagoya?'),
  ('残念ながら、名古屋を出ることにしたそうですね。名古屋での思い出は、ずっと忘れないでくださいね。', 'Sayang sekali, katanya kamu memutuskan meninggalkan Nagoya. Jangan pernah lupakan kenangan di Nagoya, ya.', 'Sadly, we hear you decided to leave Nagoya. Please never forget your memories in Nagoya.'),
  ('また会いましょう。', 'Ayo ketemu lagi.', 'Let us meet again.'),
 ],
 sign='アトムとミコより', new=[],
 ask=[('Kuro memutuskan apa?', 'What did Kuro decide?', ['Meninggalkan Nagoya', 'Tinggal di Nagoya', 'Pulang ke Osaka'], ['To leave Nagoya', 'To stay in Nagoya', 'To go back to Osaka']),
      ('Apa yang mereka minta agar tidak dilupakan?', 'What do they ask you not to forget?', ['Kenangan di Nagoya', 'Kenangan di Kyoto', 'Kenangan di Fukuoka'], ['Memories in Nagoya', 'Memories in Kyoto', 'Memories in Fukuoka'])],
 reply=('アトムさん、ミコさんへ', 'Jawab: Nagoya bagaimana?', 'Answer: how was Nagoya?',
        '名古屋は、たのしかったです。', ['名古屋は、とてもよかったです。', 'たのしかったです。'])),
]

from n3.ekstra_nagoya import EXTRA_LETTERS as _EXTRA_LETTERS
LETTERS_NAGOYA = sorted([*LETTERS_NAGOYA, *_EXTRA_LETTERS], key=lambda lt: int(lt['limit'].split('-')[1]))
