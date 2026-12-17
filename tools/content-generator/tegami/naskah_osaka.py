# Naskah 8 surat Tegami Osaka (bentuk sama dengan naskah.py). Batasnya Paw terakhir tahap peta pemicunya, bukan unit lama
# (keputusan pemilik 8 Desember 2026: kegiatan Osaka langsung tersambung ke tahap Paw); dipasang letters.py lewat
# compile_paw_letters dan diperiksa dengan kamus Paw di n3/kegiatan_osaka.py.

LETTERS_OSAKA = [
dict(id='surat-os1', limit='paw-100', stage=34, after='Osaka tahap peta 2', sender='atum', place='Kobe',
 title=('Kantor baru di Osaka', 'A new office in Osaka'),
 paras=[
  ('こんにちは。アトムです。げんきですか。', 'Halo. Saya Atum. Apakah kamu sehat?', 'Hello. It is Atum. How are you?'),
  ('おおさかにひっこしたばかりですね。新しい会社は、どうですか。', 'Kamu baru saja pindah ke Osaka, ya. Bagaimana kantor barumu?', 'You just moved to Osaka. How is your new office?'),
  ('こうべの店では、朝はそうじをすることになっています。私は、つうやくとして、外国のおきゃくさんと話しています。', 'Di toko Kobe, pagi hari wajib bersih-bersih. Saya mengobrol dengan pelanggan asing sebagai penerjemah.', 'At the Kobe shop, we have to clean in the morning. I talk with foreign customers as an interpreter.'),
  ('おおさかのたこやきは、食べれば食べるほどおいしいそうですね。また、いっしょに食べましょう。', 'Katanya takoyaki Osaka makin dimakan makin enak. Lain kali, ayo makan bareng.', 'They say Osaka takoyaki gets better the more you eat. Let us eat some together next time.'),
 ],
 sign='アトムより', new=[],
 ask=[('Atum bekerja sebagai apa?', 'What does Atum work as?', ['Penerjemah', 'Koki', 'Sopir'], ['Interpreter', 'Cook', 'Driver']),
      ('Di toko Kobe, apa yang wajib pagi hari?', 'What is a must in the morning at the Kobe shop?', ['Membersihkan toko', 'Rapat', 'Olahraga'], ['Cleaning the shop', 'A meeting', 'Exercise'])],
 reply=('アトムさんへ', 'Jawab: bagaimana kantor barumu?', 'Answer: how is your new office?',
        '新しい会社は、たのしいです。', ['会社は、たのしいです。', '新しい会社は、少したいへんです。'])),

dict(id='surat-os2', limit='paw-102', stage=35, after='Osaka tahap peta 3', sender='miko', place='Fukuoka',
 title=('Hari potongan harga', 'Discount day'),
 paras=[
  ('こんにちは。ミコです。', 'Halo. Saya Miko.', 'Hello. It is Miko.'),
  ('きのう、ふくおかのしょうてんがいへ行きました。ねびきの日だったから、何でも安かったです。', 'Kemarin saya ke jalan pertokoan di Fukuoka. Hari itu ada potongan harga, jadi semuanya murah.', 'Yesterday I went to a shopping street in Fukuoka. It was discount day, so everything was cheap.'),
  ('でも、安い店のひんしつがわるいわけではありません。いいものがたくさんありました。', 'Tapi bukan berarti kualitas toko murah itu jelek. Ada banyak barang bagus.', 'But that does not mean cheap shops have bad quality. There were lots of good things.'),
  ('おおさかのくろもんいちばは、人気だそうですね。クロさんは、もう行きましたか。', 'Katanya Pasar Kuromon di Osaka populer. Kuro, kamu sudah ke sana?', 'I hear Kuromon Market in Osaka is popular. Kuro, have you been yet?'),
 ],
 sign='ミコより', new=[],
 ask=[('Kenapa semuanya murah?', 'Why was everything cheap?', ['Ada potongan harga', 'Tokonya mau tutup', 'Barangnya cacat'], ['It was discount day', 'The shop was closing', 'The goods were damaged']),
      ('Menurut Miko, toko murah itu bagaimana?', 'What does Miko say about cheap shops?', ['Kualitasnya tidak jelek', 'Kualitasnya jelek', 'Barangnya palsu'], ['The quality is not bad', 'The quality is bad', 'The goods are fake'])],
 reply=('ミコさんへ', 'Jawab: sudah ke Pasar Kuromon?', 'Answer: have you been to Kuromon Market?',
        'はい、もう行きました。', ['まだ行っていません。', 'いいえ、まだです。'])),

dict(id='surat-os3', limit='paw-106', stage=36, after='Osaka tahap peta 5', sender='ace', place='Hiroshima',
 title=('Lampu yang lupa dimatikan', 'The light I forgot'),
 paras=[
  ('こんにちは。エースです。げんきですか。', 'Halo. Saya Ace. Apakah kamu sehat?', 'Hello. It is Ace. How are you?'),
  ('休みの日に、私はねてばかりいます。どこにも行っていません。', 'Kalau libur, saya tidur melulu. Saya tidak pergi ke mana-mana.', 'On my days off I just sleep. I do not go anywhere.'),
  ('きのうは、へやの電気がつけっぱなしでした。私は、わすれっぽいです。', 'Kemarin, lampu kamar saya dibiarkan menyala. Saya pelupa.', 'Yesterday I left the light on in my room. I am forgetful.'),
  ('クロさんは、しごとのついでに、どこかへ行きますか。', 'Kuro, sekalian kerja, kamu mampir ke suatu tempat?', 'Kuro, do you stop anywhere on your way to work?'),
 ],
 sign='エースより', new=[],
 ask=[('Kalau libur, Ace ngapain?', 'What does Ace do on days off?', ['Tidur melulu', 'Pergi keluar', 'Memasak'], ['Just sleep', 'Go out', 'Cook']),
      ('Apa yang terjadi kemarin?', 'What happened yesterday?', ['Lampunya dibiarkan menyala', 'Jendelanya pecah', 'Ace terlambat'], ['The light was left on', 'The window broke', 'Ace was late'])],
 reply=('エースさんへ', 'Jawab: sekalian kerja, kamu mampir ke mana?', 'Answer: where do you stop on your way to work?',
        'しごとのついでに、銀行へ行きます。', ['しごとのついでに、えきへ行きます。', '買い物のついでに、銀行へ行きます。'])),

dict(id='surat-os4', limit='paw-108', stage=37, after='Osaka tahap peta 6', sender='mochi', place='Okayama',
 title=('Festival di Okayama', 'A festival in Okayama'),
 paras=[
  ('こんにちは。モチです。', 'Halo. Saya Mochi.', 'Hello. It is Mochi.'),
  ('おかやまのおまつりも、人がとても多かったです。前が見えないくらいでした。', 'Festival di Okayama juga ramai sekali. Sampai depan tidak kelihatan.', 'The festival in Okayama was really crowded too. I could not even see ahead.'),
  ('雨がふったので、くつがどろだらけになりました。', 'Karena hujan, sepatu saya jadi penuh lumpur.', 'It rained, so my shoes got covered in mud.'),
  ('てんじんまつりには、子どもさえ行くそうですね。はなびのしゃしんを見せてください。', 'Katanya ke Festival Tenjin bahkan anak kecil pun datang. Tunjukkan foto kembang apinya, ya.', 'I hear even kids go to the Tenjin Festival. Please show me photos of the fireworks.'),
 ],
 sign='モチより', new=[],
 ask=[('Festival di Okayama seperti apa?', 'What was the Okayama festival like?', ['Sangat ramai', 'Sepi', 'Dibatalkan'], ['Very busy', 'Empty', 'Canceled']),
      ('Sepatu Mochi jadi bagaimana?', "What happened to Mochi's shoes?", ['Penuh lumpur', 'Rusak', 'Hilang'], ['Covered in mud', 'Broken', 'Lost'])],
 reply=('モチさんへ', 'Jawab: Festival Tenjin bagaimana?', 'Answer: how was the Tenjin Festival?',
        'はなびが、とてもきれいでした。', ['人が多くて、たいへんでした。', 'とてもたのしかったです。'])),

dict(id='surat-os5', limit='paw-112', stage=38, after='Osaka tahap peta 8', sender='atum', place='Kobe',
 title=('Rencana yang batal', 'Plans that fell through'),
 paras=[
  ('こんにちは。アトムです。', 'Halo. Saya Atum.', 'Hello. It is Atum.'),
  ('土曜日に、かいゆうかんへ行くつもりでした。でも、しごとになってしまいました。', 'Rencananya hari Sabtu saya mau ke Kaiyukan. Tapi jadi ada kerjaan.', 'I was going to go to Kaiyukan on Saturday. But I ended up having work.'),
  ('店長は、ちいきによって、おきゃくさんの考え方がちがうと言います。', 'Kata manajer toko, cara pikir pelanggan berbeda tergantung daerah.', 'The store manager says customers think differently depending on the region.'),
  ('クロさん、しごとがたいへんでも、あせることはありませんよ。', 'Kuro, walau kerjaan berat, tidak perlu buru-buru, lho.', 'Kuro, even if work is hard, there is no need to panic.'),
 ],
 sign='アトムより', new=[],
 ask=[('Rencananya Atum mau ke mana hari Sabtu?', 'Where was Atum going on Saturday?', ['Kaiyukan', 'USJ', 'Kyoto'], ['Kaiyukan', 'USJ', 'Kyoto']),
      ('Kenapa rencananya batal?', 'Why did the plan fall through?', ['Ada kerjaan', 'Turun hujan', 'Sakit'], ['He had work', 'It rained', 'He was sick'])],
 reply=('アトムさんへ', 'Jawab: akhir pekan ini rencanamu apa?', 'Answer: what are your plans this weekend?',
        'しゅうまつは、うちで休むつもりです。', ['土曜日は、ともだちと会うつもりです。', '日曜日は、さんぽするつもりです。'])),

dict(id='surat-os6', limit='paw-114', stage=39, after='Osaka tahap peta 9', sender='miko', place='Fukuoka',
 title=('Hari yang sial', 'A rough day'),
 paras=[
  ('こんにちは。ミコです。', 'Halo. Saya Miko.', 'Hello. It is Miko.'),
  ('きのう、外に出たとたん、雨がふりだしました。かさがなかったので、たいへんでした。', 'Kemarin, begitu keluar, hujan turun. Saya tidak bawa payung, jadi repot.', 'Yesterday, the moment I went out, it started to rain. I had no umbrella, so it was rough.'),
  ('夜は、しょくじの最中に、ていでんになりました。', 'Malamnya, di tengah makan, listrik padam.', 'At night, the power went out in the middle of dinner.'),
  ('おおさかのぶっかは、上がる一方だそうですね。クロさんは、だいじょうぶですか。', 'Katanya harga barang di Osaka terus naik. Kuro, kamu baik-baik saja?', 'I hear prices in Osaka keep going up. Kuro, are you doing okay?'),
 ],
 sign='ミコより', new=[],
 ask=[('Apa yang terjadi begitu Miko keluar?', 'What happened the moment Miko went out?', ['Hujan turun', 'Listrik padam', 'Ada telepon'], ['It started to rain', 'The power went out', 'A call came']),
      ('Kapan listrik padam?', 'When did the power go out?', ['Waktu makan malam', 'Waktu tidur', 'Waktu rapat'], ['During dinner', 'While sleeping', 'During a meeting'])],
 reply=('ミコさんへ', 'Jawab: kamu baik-baik saja?', 'Answer: are you doing okay?',
        'はい、だいじょうぶです。', ['ありがとう。げんきです。', 'はい、げんきです。'])),

dict(id='surat-os7', limit='paw-118', stage=40, after='Osaka tahap peta 11', sender='ace', place='Hiroshima',
 title=('Belajar untuk ujian', 'Studying for the exam'),
 paras=[
  ('こんにちは。エースです。', 'Halo. Saya Ace.', 'Hello. It is Ace.'),
  ('来月、しけんがあります。だから、べんきょうを休むわけにはいきません。', 'Bulan depan ada ujian. Jadi saya tidak bisa bolos belajar.', 'I have an exam next month. So I cannot skip studying.'),
  ('先生は、毎日つづけることだと言います。こどものころは、よく川であそんだものですが。', 'Kata guru, kuncinya terus belajar setiap hari. Padahal waktu kecil saya dulu sering main di sungai.', 'My teacher says the key is to keep at it every day. When I was little, I used to play by the river a lot, though.'),
  ('おおさかは、とうきょうにくらべて、どうですか。', 'Osaka dibanding Tokyo bagaimana?', 'How is Osaka compared to Tokyo?'),
 ],
 sign='エースより', new=[],
 ask=[('Kapan ujian Ace?', "When is Ace's exam?", ['Bulan depan', 'Besok', 'Tahun depan'], ['Next month', 'Tomorrow', 'Next year']),
      ('Menurut guru, apa kuncinya?', 'What does the teacher say is the key?', ['Terus belajar tiap hari', 'Tidur cepat', 'Banyak makan'], ['Keep at it every day', 'Go to bed early', 'Eat a lot'])],
 reply=('エースさんへ', 'Jawab: dibanding Tokyo, Osaka bagaimana?', 'Answer: how is Osaka compared to Tokyo?',
        'とうきょうにくらべて、やちんが安いです。', ['とうきょうにくらべて、人がしんせつです。', 'とうきょうにくらべて、食べ物が安いです。'])),

dict(id='surat-os8', limit='paw-120', stage=41, after='Osaka tahap peta 12', sender='bersama', place='Kobe',
 title=('Dari kami semua', 'From all of us'),
 paras=[
  ('こんにちは。みんなからのてがみです。', 'Halo. Ini surat dari kami semua.', 'Hello. This letter is from all of us.'),
  ('おおさかのしごとは、もうすぐおわりですね。おおさかは、食べ物がおいしいうえに、人がやさしい町でした。', 'Kerjamu di Osaka sebentar lagi selesai, ya. Osaka kota yang makanannya enak, ditambah lagi orangnya ramah.', 'Your work in Osaka is almost over. Osaka was a city with tasty food, and kind people too.'),
  ('たとえはなれても、クロさんのことはわすれません。', 'Sekalipun berpisah, kami tidak akan melupakan Kuro.', 'Even if we are apart, we will not forget you, Kuro.'),
  ('また、みんなで会いましょう。', 'Ayo kita semua bertemu lagi.', 'Let us all meet again.'),
 ],
 sign='アトムとミコとエースとモチより', new=[],
 ask=[('Osaka itu kota seperti apa?', 'What kind of city was Osaka?', ['Makanannya enak, orangnya ramah', 'Mahal dan sepi', 'Dingin dan jauh'], ['Tasty food, kind people', 'Expensive and quiet', 'Cold and far']),
      ('Apa janji teman-temanmu?', 'What do your friends promise?', ['Tidak akan lupa walau berpisah', 'Pindah ke Osaka', 'Menelepon tiap hari'], ['Not to forget even when apart', 'To move to Osaka', 'To call every day'])],
 reply=('みんなへ', 'Jawab: apa yang paling kamu suka dari Osaka?', 'Answer: what did you like most about Osaka?',
        'おおさかのたこやきが、一番好きです。', ['おおさかの人が好きです。', 'おおさかのおまつりが好きです。'])),
]

from n3.ekstra_osaka import EXTRA_LETTERS as _EXTRA_LETTERS
LETTERS_OSAKA = sorted([*LETTERS_OSAKA, *_EXTRA_LETTERS], key=lambda lt: int(lt['limit'].split('-')[1]))
