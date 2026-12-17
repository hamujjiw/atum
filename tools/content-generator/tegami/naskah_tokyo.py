# Naskah 8 surat Tegami Tokyo (bentuk sama dengan naskah_yokohama.py). Batasnya Paw terakhir tahap peta pemicunya;
# dipasang letters.py lewat compile_paw_letters(city='tokyo') dan diperiksa dengan kamus Paw di n2/kegiatan_tokyo.py.
# Id surat-tk1..tk8 supaya tidak bentrok dengan kota lain.

LETTERS_TOKYO = [
dict(id='surat-tk1', limit='paw-220', stage=66, after='Tokyo tahap peta 2', sender='atum', place='tokyo',
 title=('Stasiun Tokyo dan Shibuya', 'Tokyo Station and Shibuya'),
 paras=[
  ('こんにちは。アトムです。げんきですか。', 'Halo. Saya Atum. Apakah kamu sehat?', 'Hello. It is Atum. How are you?'),
  ('クロさんは、東京に着いたそうですね。東京は首都の町だけのことはありますね。', 'Katanya Kuro sudah sampai di Tokyo, ya. Tokyo memang sepadan sebagai ibu kota.', 'I hear you arrived in Tokyo, Kuro. Tokyo truly lives up to being the capital city.'),
  ('静かな浅草の工房にひきかえ、渋谷はとてもにぎやかです。技術がいいとはいえ、毎日の鍛錬も大切ですね。', 'Berbanding terbalik dengan bengkel Asakusa yang tenang, Shibuya ramai. Walau teknik bagus, latihan harian tetap penting.', 'In contrast to the quiet Asakusa workshop, Shibuya is lively. Even with good skill, daily training still matters.'),
  ('また、いっしょに上野の公園を歩きましょう。', 'Lain kali, ayo jalan bareng di Taman Ueno.', 'Let us walk in Ueno Park together next time.'),
 ],
 sign='アトムより', new=[],
 ask=[('Tempat mana yang sangat ramai dibanding bengkel Asakusa?', 'Which place is very lively compared to the Asakusa workshop?', ['Shibuya', 'Taman Ueno', 'Stasiun Yokohama'], ['Shibuya', 'Ueno Park', 'Yokohama Station']),
      ('Atum mengajak berjalan bareng di mana lain kali?', 'Where does Atum invite Kuro to walk together next time?', ['Taman Ueno', 'Pecinan Chukagai', 'Kastil Nagoya'], ['Ueno Park', 'Yokohama Chinatown', 'Nagoya Castle'])],
 reply=('アトムさんへ', 'Jawab: suasana Shibuya bagaimana?', 'Answer: how is the atmosphere in Shibuya?',
        '渋谷は、とてもにぎやかです。', ['渋谷は、とても楽しいです。', '東京は、にぎやかです。'])),

dict(id='surat-tk2', limit='paw-222', stage=67, after='Tokyo tahap peta 3', sender='miko', place='tokyo',
 title=('Asakusa dan Akihabara', 'Asakusa and Akihabara'),
 paras=[
  ('こんにちは。ミコです。', 'Halo. Saya Miko.', 'Hello. It is Miko.'),
  ('浅草では心配しつつも、書道の鍛錬を続けているそうですね。名匠の話は聞くにたる内容でしたか。', 'Katanya di Asakusa kamu terus berlatih kaligrafi meski cemas. Apa cerita sang maestro layak didengar?', "I heard you keep practicing calligraphy in Asakusa despite worries. Was the master's story worth hearing?"),
  ('秋葉原の精密な設計も信頼にたる技術ですね。装置は基本がいいので、改造するにはおよばないとのことです。', 'Desain presisi Akihabara juga teknologi yang layak dipercaya. Katanya alatnya sudah bagus, tak perlu dimodifikasi.', "Akihabara's precision design is technology worthy of trust too. They say the device basics are good, needing no changes."),
 ],
 sign='ミコより', new=[],
 ask=[('Apa yang terus dilatih di Asakusa?', 'What is being practiced continuously in Asakusa?', ['Kaligrafi', 'Berenang', 'Memasak'], ['Calligraphy', 'Swim', 'Cook']),
      ('Kenapa perangkat di Akihabara tidak perlu dimodifikasi?', 'Why does the Akihabara device need no modification?', ['Dasarnya sudah bagus', 'Belum dibeli', 'Sudah dijual'], ['Its basics are already good', 'It was not bought yet', 'It was already sold'])],
 reply=('ミコさんへ', 'Jawab: kamu sudah mampir ke Akihabara?', 'Answer: have you dropped by Akihabara?',
        'はい、行きました。', ['はい、もう行きました。', 'まだ行っていません。'])),

dict(id='surat-tk3', limit='paw-226', stage=68, after='Tokyo tahap peta 5', sender='ace', place='tokyo',
 title=('Marunouchi dan Shinjuku', 'Marunouchi and Shinjuku'),
 paras=[
  ('こんにちは。エースです。げんきですか。', 'Halo. Saya Ace. Apakah kamu sehat?', 'Hello. It is Ace. How are you?'),
  ('計画のうえでは、丸の内の仕事はあした終わるそうですね。昇進したうえは、私も責任をもってがんばります。', 'Katanya di atas kertas kerja Marunouchi selesai besok. Karena sudah naik jabatan, saya juga akan berusaha penuh tanggung jawab.', 'I hear on paper the Marunouchi work ends tomorrow. Now that I got promoted, I will work responsibly too.'),
  ('場所からいうと、都庁は新宿駅の近くにあって便利ですね。裁判をつうじて、憲法が大切だと分かりますね。', 'Dilihat dari lokasinya, Balai Kota dekat Stasiun Shinjuku dan praktis, ya. Lewat persidangan, pentingnya konstitusi juga dipahami.', 'In terms of location, City Hall is near Shinjuku Station and convenient. Through trials, the importance of the constitution becomes clear too.'),
 ],
 sign='エースより', new=[],
 ask=[('Menurut rencana, kapan pekerjaan Marunouchi berakhir?', 'According to the plan, when does Marunouchi work end?', ['Besok', 'Bulan depan', 'Tahun depan'], ['Tomorrow', 'Next month', 'Next year']),
      ('Balai Kota Tokyo berada di dekat mana?', 'Tokyo City Hall is located near where?', ['Shinjuku', 'Odaiba', 'Asakusa'], ['Shinjuku', 'Odaiba', 'Asakusa'])],
 reply=('エースさんへ', 'Jawab: pekerjaan di Marunouchi bagaimana?', 'Answer: how is work in Marunouchi?',
        '丸の内の仕事は、楽しいです。', ['がんばっています。', 'あした終わります。'])),

dict(id='surat-tk4', limit='paw-228', stage=69, after='Tokyo tahap peta 6', sender='mochi', place='tokyo',
 title=('Alam kota dan onsen', 'Urban nature and hot springs'),
 paras=[
  ('こんにちは。モチです。', 'Halo. Saya Mochi.', 'Hello. It is Mochi.'),
  ('資源の保全しだいで、未来の自然が変わりますね。温暖化ゆえに、毎日の節電が大切だと思います。', 'Tergantung pelestarian sumber daya, alam masa depan berubah. Karena pemanasan global, saya rasa hemat listrik tiap hari penting.', 'Depending on resource preservation, future nature changes. Because of global warming, daily power saving feels vital.'),
  ('寒い日は、温泉に入るにかぎりますね。クロさんも、あたたかい温泉でゆっくり休んでください。', 'Di hari dingin, paling mantap berendam onsen, ya. Kuro juga istirahatlah santai di onsen hangat.', 'On cold days, nothing beats a hot spring soak. Please rest comfortably in a warm hot spring too, Kuro.'),
 ],
 sign='モチより', new=[],
 ask=[('Karena pemanasan global, apa yang penting dilakukan tiap hari?', 'Because of global warming, what matters every day?', ['Hemat listrik', 'Beli baju baru', 'Pindah rumah'], ['Saving electricity', 'Buying new clothes', 'Moving house']),
      ('Apa saran Mochi untuk Kuro di hari dingin?', 'What does Mochi suggest for Kuro on cold days?', ['Istirahat di onsen hangat', 'Pergi ke pantai', 'Belanja di stasiun'], ['Rest in a warm hot spring', 'Go to the beach', 'Shop at the station'])],
 reply=('モチさんへ', 'Jawab: kamu suka berendam di onsen?', 'Answer: do you like soaking in hot springs?',
        'はい、とても好きです。', ['はい、好きです。', '温泉は、きもちいいです。'])),

dict(id='surat-tk5', limit='paw-232', stage=70, after='Tokyo tahap peta 8', sender='atum', place='tokyo',
 title=('Kampus dan sastra Tokyo', 'Campus and Tokyo literature'),
 paras=[
  ('こんにちは。アトムです。', 'Halo. Saya Atum.', 'Hello. It is Atum.'),
  ('学会で発表したので、理論が有名になったというわけですね。銀座で見つけた作家の随筆は言葉ではあらわしがたい魅力があります。', 'Karena presentasi di konferensi, jadi teorinya terkenal, ya. Esai penulis di Ginza punya pesona yang sulit diungkapkan kata.', "Presenting at the conference means the theory became famous. That author's essay in Ginza has charm hard to put into words."),
  ('美術館の作品が多いので、一日では鑑賞しきれませんね。今日はいいことづくめで、とてもうれしいです。', 'Karya di museum banyak, tak habis dinikmati sehari. Hari ini serba hal baik, saya merasa sangat senang.', 'There are too many artworks to enjoy in one day. Today is full of good things, making me very happy.'),
 ],
 sign='アトムより', new=[],
 ask=[('Di mana Atum menemukan esai penulis itu?', "Where did Atum find the author's essay?", ['Ginza', 'Shinjuku', 'Akihabara'], ['Ginza', 'Shinjuku', 'Akihabara']),
      ('Bagaimana perasaan Atum hari ini?', 'How does Atum feel today?', ['Sangat senang karena serba hal baik', 'Sedih karena hujan', 'Lelah karena ujian'], ['Very happy with all good things', 'Sad because of rain', 'Tired from exams'])],
 reply=('アトムさんへ', 'Jawab: kamu suka membaca sastra?', 'Answer: do you enjoy reading literature?',
        'はい、文学が好きです。', ['はい、とても好きです。', '物語は、おもしろいです。'])),

dict(id='surat-tk6', limit='paw-234', stage=71, after='Tokyo tahap peta 9', sender='miko', place='tokyo',
 title=('Keseharian dan tata krama', 'Daily life and manners'),
 paras=[
  ('こんにちは。ミコです。', 'Halo. Saya Miko.', 'Hello. It is Miko.'),
  ('今週は雨で干すことができず、洗濯物は増えるばかりですね。地球の資源は減るばかりなので、節電も続けています。', 'Minggu ini hujan tak bisa jemur, cucian terus bertambah. Sumber daya bumi makin berkurang, jadi saya terus hemat listrik.', "Unable to dry clothes in rain this week, laundry keeps growing. Earth's resources keep shrinking, so I keep saving power."),
  ('公共の場所でマナーに違反するものではありませんね。みんなが道徳を守るようにならないものでしょうか。', 'Di tempat umum tidak sepantasnya melanggar tata krama. Tidak bisakah ya semua orang menjaga etika moral?', 'One ought not to break manners in public places. If only everyone would uphold morals and ethics.'),
 ],
 sign='ミコより', new=[],
 ask=[('Kenapa cucian Miko terus bertambah minggu ini?', "Why does Miko's laundry keep piling up this week?", ['Tidak bisa menjemur karena hujan', 'Mesin cuci rusak', 'Lupa membeli sabun'], ['Cannot dry it due to rain', 'Washing machine broke', 'Forgot to buy soap']),
      ('Apa yang diharapkan Miko dari semua orang?', 'What does Miko wish everyone would do?', ['Menjaga etika moral', 'Membeli buku baru', 'Pergi berlibur'], ['Uphold morals and ethics', 'Buy new books', 'Go on vacation'])],
 reply=('ミコさんへ', 'Jawab: kamu juga terus menghemat listrik?', 'Answer: do you also keep saving power?',
        'はい、節電しています。', ['はい、気をつけています。', 'はい、毎日節電しています。'])),

dict(id='surat-tk7', limit='paw-238', stage=72, after='Tokyo tahap peta 11', sender='ace', place='tokyo',
 title=('Inovasi Odaiba dan tekad', 'Odaiba innovation and resolve'),
 paras=[
  ('こんにちは。エースです。', 'Halo. Saya Ace.', 'Hello. It is Ace.'),
  ('議論では、主張の根拠は確実であるにこしたことはありませんね。', 'Dalam diskusi, dasar argumen paling bagus memang yang pasti terjamin, ya.', 'In a discussion, nothing beats reliable grounds for a claim.'),
  ('きのう、おだいばの新しい建築を見て、現代の革新がよく分かりました。', 'Kemarin, melihat arsitektur baru Odaiba, saya pahami inovasi modern dengan baik.', "Yesterday, seeing Odaiba's new architecture, I understood modern innovation well."),
  ('忍耐することなしに、大きな成功はできません。努力のみが、成果につながる確実な道ですね。', 'Tanpa bersabar, sukses besar tak bisa diraih. Hanya usaha keras yang jadi jalan pasti menuju buah hasil.', 'Without patience, great success cannot be won. Effort alone is the sure path leading to results.'),
 ],
 sign='エースより', new=[],
 ask=[('Di mana Ace memahami inovasi modern?', 'Where did Ace understand modern innovation?', ['Odaiba', 'Ueno', 'Asakusa'], ['Odaiba', 'Ueno', 'Asakusa']),
      ('Menurut Ace, tanpa apa sukses besar tidak bisa diraih?', 'According to Ace, without what is great success impossible?', ['Kesabaran', 'Keberuntungan', 'Harga murah'], ['Patience', 'Luck', 'Low prices'])],
 reply=('エースさんへ', 'Jawab: arsitektur Odaiba bagaimana?', 'Answer: how is the architecture in Odaiba?',
        'おだいばの建築は、すばらしいです。', ['とてもきれいです。', 'とてもすごいです。'])),

dict(id='surat-tk8', limit='paw-240', stage=73, after='Tokyo tahap peta 12', sender='bersama', place='tokyo',
 title=('Langit bintang dan kelulusan', 'Starry skies and graduation'),
 paras=[
  ('こんにちは。アトムとミコです。', 'Halo. Kami Atum dan Miko.', 'Hello. It is Atum and Miko.'),
  ('クロさん、今日をもって東京の講義を修了しましたね。毎日の勉強により、卒業にいたりました。', 'Kuro, terhitung hari ini kuliah Tokyo resmi tuntas, ya. Berkat belajar tiap hari, akhirnya sampai pada kelulusan.', 'Kuro, as of today Tokyo lectures have concluded. Through daily study, you reached graduation.'),
  ('卒業となると、希望と心配がどちらもありますね。今夜は天文台で東京の星空をいっしょに見ましょう。', 'Begitu tiba kelulusan, harapan dan cemas sama-sama ada. Malam ini ayo lihat langit berbintang Tokyo bersama di observatorium.', "When graduation arrives, both hope and worry arise. Tonight let us view Tokyo's starry skies together at the observatory."),
  ('これからも、東京での活躍を応援しています。', 'Ke depannya juga, kami mendukung kiprahmu di Tokyo.', 'Going forward too, we cheer on your active role in Tokyo.'),
 ],
 sign='アトムとミコより', new=[],
 ask=[('Berkat apa Kuro mencapai kelulusan?', 'Through what did Kuro reach graduation?', ['Belajar setiap hari', 'Liburan panjang', 'Naik pesawat'], ['Studying every day', 'A long vacation', 'Flying by plane']),
      ('Atum dan Miko mengajak melihat langit berbintang di mana?', 'Where do Atum and Miko invite Kuro to view the starry sky?', ['Observatorium', 'Stasiun Tokyo', 'Pabrik tua'], ['Observatory', 'Tokyo Station', 'An old factory'])],
 reply=('アトムさん、ミコさんへ', 'Jawab: bagaimana perasaanmu setelah lulus di Tokyo?', 'Answer: how do you feel after graduating in Tokyo?',
        'とてもうれしいです。', ['とても幸せです。', '安心しました。'])),
]

from n2.ekstra_tokyo import EXTRA_LETTERS as _EXTRA_LETTERS
LETTERS_TOKYO = sorted([*LETTERS_TOKYO, *_EXTRA_LETTERS], key=lambda lt: int(lt['limit'].split('-')[1]))
