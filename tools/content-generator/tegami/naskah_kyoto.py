# Naskah 8 surat Tegami Kyoto (bentuk sama dengan naskah_osaka.py). Batasnya Paw terakhir tahap peta pemicunya, bukan
# unit lama (kegiatan Kyoto langsung tersambung ke tahap Paw seperti Osaka); dipasang letters.py lewat
# compile_paw_letters(city='kyoto') dan diperiksa dengan kamus Paw di n3/kegiatan_kyoto.py.

LETTERS_KYOTO = [
dict(id='surat-q1', limit='paw-124', stage=42, after='Kyoto tahap peta 2', sender='atum', place='Osaka',
 title=('Rumah kayu di Kyoto', 'A townhouse in Kyoto'),
 paras=[
  ('こんにちは。アトムです。げんきですか。', 'Halo. Saya Atum. Apakah kamu sehat?', 'Hello. It is Atum. How are you?'),
  ('クロさんは、町家に住んでいるそうですね。', 'Katanya Kuro tinggal di rumah kayu, ya.', 'I hear you live in a townhouse, Kuro.'),
  ('町家では、靴をぬいでからでないと、はいれませんね。おおさかの私の家も、そうです。', 'Di rumah kayu, kalau belum lepas sepatu tidak bisa masuk. Rumah saya di Osaka juga begitu.', 'In a townhouse you cannot go in until you take off your shoes. My place in Osaka is the same.'),
  ('京都では、きよみずでらをちゅうしんに歩きたいです。また、いっしょに行きましょう。', 'Di Kyoto, saya mau jalan-jalan di sekitar Kiyomizudera. Lain kali, ayo pergi bareng.', 'In Kyoto I want to walk around Kiyomizudera. Let us go together next time.'),
 ],
 sign='アトムより', new=[],
 ask=[('Kuro tinggal di mana?', 'Where does Kuro live?', ['Rumah kayu', 'Apartemen', 'Hotel'], ['A townhouse', 'An apartment', 'A hotel']),
      ('Atum mau jalan-jalan di sekitar mana?', 'Where does Atum want to walk around?', ['Kiyomizudera', 'Arashiyama', 'Stasiun Kyoto'], ['Kiyomizudera', 'Arashiyama', 'Kyoto Station'])],
 reply=('アトムさんへ', 'Jawab: rumah kayunya bagaimana?', 'Answer: how is the townhouse?',
        '町家は、とてもいいです。', ['町家は、少しさむいです。', '町家は、たのしいです。'])),

dict(id='surat-q2', limit='paw-126', stage=43, after='Kyoto tahap peta 3', sender='miko', place='Fukuoka',
 title=('Kelas upacara teh', 'Tea ceremony class'),
 paras=[
  ('こんにちは。ミコです。', 'Halo. Saya Miko.', 'Hello. It is Miko.'),
  ('ふくおかでも、茶道の教室に入りました。お作法さえ覚えればだれでも出来ますよ。', 'Di Fukuoka saya juga ikut kelas upacara teh. Asal hafal tata kramanya, siapa pun bisa, lho.', 'I joined a tea ceremony class in Fukuoka too. Anyone can do it once they learn the manners.'),
  ('でも、まっちゃは少しにがいです。飲まないことには味は分かりませんね。', 'Tapi matcha agak pahit. Kalau tidak diminum, rasanya tidak akan ketahuan, ya.', 'But matcha is a little bitter. You will not know the taste unless you drink it.'),
  ('クロさんは、京都の和菓子を食べましたか。', 'Kuro, kamu sudah makan kue Jepang Kyoto?', 'Kuro, have you had Kyoto sweets?'),
 ],
 sign='ミコより', new=[],
 ask=[('Miko ikut kelas apa?', 'What class did Miko join?', ['Upacara teh', 'Memasak', 'Menari'], ['Tea ceremony', 'Cook', 'Dancing']),
      ('Menurut Miko, matcha rasanya bagaimana?', 'How does Miko say matcha tastes?', ['Agak pahit', 'Manis sekali', 'Asin'], ['A little bitter', 'Very sweet', 'Salty'])],
 reply=('ミコさんへ', 'Jawab: sudah makan kue Jepang Kyoto?', 'Answer: have you had Kyoto sweets?',
        'はい、もう食べました。', ['まだ食べていません。', 'いいえ、まだです。'])),

dict(id='surat-q3', limit='paw-130', stage=44, after='Kyoto tahap peta 5', sender='ace', place='Hiroshima',
 title=('Daun merah', 'Red leaves'),
 paras=[
  ('こんにちは。エースです。げんきですか。', 'Halo. Saya Ace. Apakah kamu sehat?', 'Hello. It is Ace. How are you?'),
  ('ひろしまの山も、寒くなるにつれてもみじが赤くなります。', 'Gunung di Hiroshima juga, makin dingin daunnya makin merah.', 'In Hiroshima too, the leaves on the mountains get redder as it gets colder.'),
  ('私は、アルバイトをとおしていろいろな経験をしました。今は、作りかけの折り紙があります。', 'Lewat kerja sambilan, saya dapat banyak pengalaman. Sekarang ada origami setengah jadi.', 'Through part-time work I gained lots of experience. Right now I have a half-made origami.'),
  ('クロさんは、かもがわにそって歩きましたか。', 'Kuro, kamu sudah jalan menyusuri Sungai Kamo?', 'Kuro, have you walked along the Kamo River?'),
 ],
 sign='エースより', new=[],
 ask=[('Gunung di Hiroshima jadi bagaimana?', 'What happens to the mountains in Hiroshima?', ['Daunnya makin merah', 'Bersalju', 'Penuh orang'], ['The leaves get redder', 'It snows', 'Crowded'])
      , ('Ace punya apa sekarang?', 'What does Ace have right now?', ['Origami setengah jadi', 'Kue Jepang', 'Buku baru'], ['A half-made origami', 'Japanese sweets', 'A new book'])],
 reply=('エースさんへ', 'Jawab: sudah jalan di Sungai Kamo?', 'Answer: have you walked along the Kamo River?',
        'はい、もう歩きました。', ['いいえ、まだです。', 'まだです。'])),

dict(id='surat-q4', limit='paw-132', stage=45, after='Kyoto tahap peta 6', sender='mochi', place='Okayama',
 title=('Roti yang baru matang', 'Freshly baked bread'),
 paras=[
  ('こんにちは。モチです。', 'Halo. Saya Mochi.', 'Hello. It is Mochi.'),
  ('おかやまの店で、やきたてのパンを食べました。とてもおいしかったです。', 'Di toko di Okayama, saya makan roti yang baru dipanggang. Enak sekali.', 'At a shop in Okayama I ate freshly baked bread. It was really good.'),
  ('私は、勉強にくわえてアルバイトもしています。少しいそがしいです。', 'Selain belajar, saya juga kerja sambilan. Agak sibuk.', 'Besides studying, I also work part-time. I am a bit busy.'),
  ('クロさんは、だいがくで何をしていますか。', 'Kuro, kamu ngapain di kampus?', 'Kuro, what are you doing at the university?'),
 ],
 sign='モチより', new=[],
 ask=[('Mochi makan apa?', 'What did Mochi eat?', ['Roti yang baru dipanggang', 'Takoyaki', 'Kue Jepang'], ['Freshly baked bread', 'Takoyaki', 'Japanese sweets']),
      ('Selain belajar, Mochi ngapain?', 'Besides studying, what does Mochi do?', ['Kerja sambilan', 'Olahraga', 'Memasak'], ['Works part-time', 'Exercise', 'Cook'])],
 reply=('モチさんへ', 'Jawab: di kampus kamu ngapain?', 'Answer: what do you do at the university?',
        'だいがくで、けんきゅうをしています。', ['だいがくで、勉強をしています。', 'だいがくで、日本語を勉強しています。'])),

dict(id='surat-q5', limit='paw-136', stage=46, after='Kyoto tahap peta 8', sender='atum', place='Osaka',
 title=('Gugup sebelum ujian', 'Nervous before the exam'),
 paras=[
  ('こんにちは。アトムです。', 'Halo. Saya Atum.', 'Hello. It is Atum.'),
  ('来週、おおさかでしけんがあります。しけんの前はきんちょうしてしょうがありません。', 'Minggu depan ada ujian di Osaka. Sebelum ujian, saya gugup banget.', 'Next week I have an exam in Osaka. I get so nervous before exams.'),
  ('クロさんは、ふしみいなりに行きましたか。夜の山は怖いにきまっていますね。', 'Kuro, kamu sudah ke Fushimi Inari? Gunung malam hari sudah pasti seram, ya.', 'Kuro, have you been to Fushimi Inari? A mountain at night must be scary.'),
  ('しけんがおわったら、京都へ行きます。', 'Kalau ujiannya selesai, saya ke Kyoto.', 'When the exam is over, I will come to Kyoto.'),
 ],
 sign='アトムより', new=[],
 ask=[('Atum ada apa minggu depan?', 'What does Atum have next week?', ['Ujian', 'Festival', 'Rapat'], ['An exam', 'A festival', 'A meeting']),
      ('Setelah ujian, Atum mau ke mana?', 'Where will Atum go after the exam?', ['Kyoto', 'Tokyo', 'Kobe'], ['Kyoto', 'Tokyo', 'Kobe'])],
 reply=('アトムさんへ', 'Jawab: sudah ke Fushimi Inari?', 'Answer: have you been to Fushimi Inari?',
        'はい、もう行きました。', ['まだ行っていません。', 'いいえ、まだです。'])),

dict(id='surat-q6', limit='paw-138', stage=47, after='Kyoto tahap peta 9', sender='miko', place='Fukuoka',
 title=('Topan di Fukuoka', 'A typhoon in Fukuoka'),
 paras=[
  ('こんにちは。ミコです。', 'Halo. Saya Miko.', 'Hello. It is Miko.'),
  ('ふくおかは、明日、台風が来るおそれがあります。', 'Di Fukuoka, besok dikhawatirkan topan datang.', 'In Fukuoka, there is a risk of a typhoon tomorrow.'),
  ('残念なことに、雨で祭りが中止になりました。私は、今日はかぜぎみです。', 'Sayang sekali, festivalnya batal karena hujan. Hari ini saya agak flu.', 'Sadly, the festival was canceled because of the rain. I have a bit of a cold today.'),
  ('クロさんは、げんきですか。京都の天気は、どうですか。', 'Kuro, kamu sehat? Cuaca di Kyoto bagaimana?', 'Kuro, are you well? How is the weather in Kyoto?'),
 ],
 sign='ミコより', new=[],
 ask=[('Apa yang dikhawatirkan besok di Fukuoka?', 'What is feared tomorrow in Fukuoka?', ['Topan', 'Gempa', 'Salju'], ['A typhoon', 'An earthquake', 'Snow']),
      ('Bagaimana keadaan Miko hari ini?', 'How is Miko today?', ['Agak flu', 'Sehat sekali', 'Capek kerja'], ['A bit of a cold', 'Very well', 'Tired from work'])],
 reply=('ミコさんへ', 'Jawab: cuaca di Kyoto bagaimana?', 'Answer: how is the weather in Kyoto?',
        '京都は、いい天気です。', ['京都は、雨です。', '京都は、少しさむいです。'])),

dict(id='surat-q7', limit='paw-142', stage=48, after='Kyoto tahap peta 11', sender='ace', place='Hiroshima',
 title=('Gion Matsuri', 'Gion Festival'),
 paras=[
  ('こんにちは。エースです。', 'Halo. Saya Ace.', 'Hello. It is Ace.'),
  ('ぎおんまつりは、京都ばかりでなくひろしまでも有名ですよ。', 'Gion Matsuri terkenal bukan hanya di Kyoto, di Hiroshima juga, lho.', 'Gion Festival is famous not only in Kyoto but in Hiroshima too.'),
  ('大人はもちろん子どもも好きだそうですね。やまぼこのしゃしんを見せてください。', 'Katanya orang dewasa sudah pasti suka, anak-anak pun suka. Tunjukkan foto kereta hiasnya, ya.', 'I hear adults love it, and kids do too. Please show me photos of the floats.'),
  ('しごとがおわりしだい、ひろしまの店で、おみやげを買います。', 'Begitu kerja selesai, saya beli oleh-oleh di toko di Hiroshima.', 'As soon as work is over, I will buy souvenirs at a shop in Hiroshima.'),
 ],
 sign='エースより', new=[],
 ask=[('Gion Matsuri terkenal di mana saja?', 'Where is Gion Festival famous?', ['Kyoto dan Hiroshima', 'Hanya di Kyoto', 'Hanya di Tokyo'], ['Kyoto and Hiroshima', 'Only Kyoto', 'Only Tokyo']),
      ('Ace minta apa?', 'What does Ace ask for?', ['Foto kereta hias', 'Oleh-oleh', 'Surat balasan'], ['Photos of the floats', 'Souvenirs', 'A reply letter'])],
 reply=('エースさんへ', 'Jawab: Gion Matsuri bagaimana?', 'Answer: how was Gion Festival?',
        'やまぼこが、とてもきれいでした。', ['人が多くて、たいへんでした。', 'とてもたのしかったです。'])),

dict(id='surat-q8', limit='paw-144', stage=49, after='Kyoto tahap peta 12', sender='bersama', place='Osaka',
 title=('Sampai jumpa, Kyoto', 'Goodbye, Kyoto'),
 paras=[
  ('こんにちは。アトムとミコです。', 'Halo. Kami Atum dan Miko.', 'Hello. It is Atum and Miko.'),
  ('クロさん、京都は、どうでしたか。', 'Kuro, Kyoto bagaimana?', 'Kuro, how was Kyoto?'),
  ('京都をはなれても、心は一緒です。名古屋へいくとしても、また会いましょう。', 'Meski meninggalkan Kyoto, hati kita tetap bersama. Kalaupun kamu ke Nagoya, ayo ketemu lagi.', 'Even if you leave Kyoto, our hearts are together. Even if you go to Nagoya, let us meet again.'),
  ('クロさんの日記をもとに、本を作りたいです。', 'Kami mau bikin buku berdasarkan buku harian Kuro.', 'We want to make a book together based on your diary.'),
 ],
 sign='アトムとミコより', new=[],
 ask=[('Mereka mau bikin apa?', 'What do they want to make?', ['Buku', 'Kue', 'Film'], ['A book', 'Cake', 'A film']),
      ('Buku itu berdasarkan apa?', 'What is the book based on?', ['Buku harian Kuro', 'Foto Kyoto', 'Surat Atum'], ["Kuro's diary", 'Kyoto photos', "Atum's letters"])],
 reply=('アトムさん、ミコさんへ', 'Jawab: Kyoto bagaimana?', 'Answer: how was Kyoto?',
        '京都は、たのしかったです。', ['京都は、とてもよかったです。', 'たのしかったです。'])),
]

from n3.ekstra_kyoto import EXTRA_LETTERS as _EXTRA_LETTERS
LETTERS_KYOTO = sorted([*LETTERS_KYOTO, *_EXTRA_LETTERS], key=lambda lt: int(lt['limit'].split('-')[1]))
