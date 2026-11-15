# Naskah obrolan kucing Kota 1 (Fukuoka), satu per tahap di unit pertamanya (Keputusan bagian 4, ritme kegiatan).
# Tiap obrolan adalah versi terbuka tugas paw 4 unit itu (Pedoman G5) dan hanya memakai butir yang sudah diajarkan
# sampai unit itu. Kalimatnya diambil dari pelajaran (said) supaya rekamannya ada. Tanpa nama orang atau kucing di
# kalimat Jepang.
from core import *

# Tahap Hari Pertama: pagi di penginapan.
chat('f-u1', 'rumah',
     'Kamu menginap di penginapan kecil di Fukuoka. {nama} pemilik penginapannya.',
     "You're staying at a small inn in Fukuoka. {nama} runs the inn.", [
         turn('おはようございます。', 'おはようございます。', ['こんばんは。', 'おやすみなさい。'],
              'Masih pagi. {nama} menyapamu di ruang depan.', '{nama} greets you in the front room. It is still morning.'),
         turn('どうもありがとうございます。', 'どういたしまして。', ['いってきます。', 'おやすみなさい。'],
              'Kamu menemukan kunci {nama} di bawah meja. {nama} berterima kasih.',
              '{nama} thanks you for finding their key under the table.', typed=True),
         turn('こんばんは。', 'こんばんは。', ['おはようございます。', 'いってらっしゃい。'],
              'Malamnya kamu pulang ke penginapan.', 'In the evening, you come back to the inn.'),
         turn('おやすみなさい。', 'おやすみなさい。', ['こんにちは。', 'いってきます。'],
              'Sudah larut. Kamu mau tidur.', "It's late. You're going to bed.", typed=True),
     ])

# Tahap Kenalan: tetangga baru di asrama.
chat('f-u3', 'rumah',
     'Kamu baru pindah ke asrama. {nama} penghuni kamar sebelah.',
     'You just moved into a dorm. {nama} lives in the room next door.', [
         turn('はじめまして。', 'よろしくおねがいします。', ['おやすみなさい。', 'いいえ、ちがいます。'],
              'Kalian baru pertama kali bertemu.', "It's the first time you two meet."),
         turn('にほんじんですか。', 'いいえ、インドネシアじんです。', ['はい、キムです。', 'こちらはたなかさんです。'],
              'Kamu dari Indonesia.', "You're from Indonesia.", typed=True),
         turn('すみません、もういちどおねがいします。', 'わたしはインドネシアじんです。',
              ['わたしはかんこくじんです。', 'ごめんなさい、わかりません。'],
              '{nama} kurang jelas mendengar jawabanmu.', "{nama} didn't quite catch your answer."),
         turn('わたしはかんこくじんです。', 'そうですか。', ['ごめんなさい。', 'いってきます。'],
              '{nama} bercerita tentang asalnya.', '{nama} tells you where they are from.'),
         turn('おやすみなさい。', 'おやすみなさい。', ['おはようございます。', 'はじめまして。'],
              'Sudah malam. {nama} masuk ke kamarnya.', "It's night. {nama} goes into their room.", typed=True),
     ])

# Tahap Makan dan Minum: memesan minuman di kafe.
chat('f-u5', 'restoran',
     'Kamu duduk di kafe dekat stasiun. {nama} pelayan kafenya.',
     'You sit down at a cafe near the station. {nama} is the server.', [
         turn('いらっしゃいませ。', 'すみません、メニュー、おねがいします。', ['これはおちゃです。', 'はい、コーヒーです。'],
              'Kamu belum tahu mau minum apa.', "You don't know what to drink yet."),
         turn('メニュー、どうぞ。', 'すみません、これはなんですか。', ['ありがとう。またね。', 'はい、どうぞ。'],
              'Ada gambar minuman yang tidak kamu kenal.', "There's a picture of a drink you don't recognize."),
         turn('それはジュースです。', 'ジュースをください。', ['これはコーヒーじゃないです。', 'のみものは？'],
              'Kamu mau minum jus.', 'You want juice.', typed=True, also=['ジュース、おねがいします。']),
         turn('コーヒー、どうぞ。', 'すみません、ジュースをください。', ['コーヒー、おねがいします。', 'はい、どうぞ。'],
              '{nama} salah membawa kopi. Kamu tadi memesan jus.',
              '{nama} brings coffee by mistake. You ordered juice.'),
         turn('ごめんなさい。', 'だいじょうぶです。', ['いらっしゃいませ。', 'これはなんですか。'],
              'Kamu tidak marah.', "You're not upset.", typed=True, also=['いいえ、だいじょうぶです。']),
     ], them='celemek')

# Tahap Angka dan Belanja: menyewa loker di stasiun.
chat('f-u7', 'stasiun',
     'Kamu mau menitipkan tas di loker stasiun. {nama} petugas stasiunnya.',
     'You want to leave your bag in a station locker. {nama} works at the station.', [
         turn('こんにちは。', 'ロッカーはひゃくえんですか。', ['ロッカーはさんばんです。', 'はい、いちです。'],
              'Kamu ingin tahu biaya lokernya.', 'You want to know how much the locker costs.'),
         turn('はい、ひゃくえんです。', 'ひゃくえん、どうぞ。', ['いいえ、せんえんです。', 'これはロッカーですか。'],
              'Kamu membayar sekarang.', 'You pay now.', typed=True),
         turn('なんばんですか。', 'さんばん、おねがいします。', ['ひゃくえんです。', 'はい、いちです。'],
              'Loker nomor tiga masih kosong.', 'Locker number three is still free.', typed=True),
         turn('それはさんばんです。', 'どうもありがとうございます。', ['いいえ、ごばんです。', 'ろくばんをください。'],
              '{nama} menunjuk loker yang benar.', '{nama} points to the right locker.'),
     ], them='petugas')

# Tahap Barang dan Keluarga: payung ketinggalan.
chat('f-u9', 'stasiun',
     'Payungmu tertinggal di kereta. Kamu datang ke loket barang ketinggalan. {nama} petugasnya.',
     'You left your umbrella on the train. You go to the lost-and-found counter. {nama} works there.', [
         turn('こんにちは。', 'すみません、わすれものです。', ['あれはほんです。', 'このほんはやすいです。'],
              'Kamu mau bilang ada barangmu yang ketinggalan.', 'You want to say you left something behind.'),
         turn('このかさですか。', 'わたしのじゃないです。', ['はい、わすれものです。', 'それはなんですか。'],
              'Payung yang ditunjukkan {nama} bukan punyamu.', "The umbrella {nama} shows you isn't yours.",
              typed=True),
         turn('じゃ、あれですか。', 'あのかさはわたしのです。', ['あれはかばんですか。', 'わたしのです。'],
              'Payungmu yang biru ada di rak sana.', 'Your blue umbrella is on the shelf over there.', typed=True,
              also=['はい、あれです。']),
         turn('はい、どうぞ。', 'わたしのかさです。ありがとうございます。', ['これはだれのですか。', 'かさをください。'],
              '{nama} memberikan payungmu.', '{nama} hands you your umbrella.'),
     ], them='petugas')

# Tahap Di Kota: membaca papan di stasiun.
chat('f-u11', 'stasiun',
     'Kamu baru turun dari kereta di stasiun besar. {nama} petugas stasiun yang ramah.',
     'You just got off the train at a big station. {nama} is a friendly station worker.', [
         turn('こんにちは。', 'すみません、トイレは？', ['トイレはあれです。', 'これはトイレじゃないです。'],
              'Kamu mencari toilet dulu.', "You're looking for the restroom first."),
         turn('トイレはあれです。', 'どうもありがとうございます。', ['いいえ、びょういんです。', 'すみません、ホテルは？'],
              '{nama} menunjuk papan toilet.', '{nama} points at the restroom sign.', typed=True),
         turn('どういたしまして。', 'すみません、かいさつは？', ['かいさつはあれです。', 'はい、エレベーターです。'],
              'Sesudah itu kamu mau keluar lewat gerbang tiket.', 'After that, you want to leave through the ticket gate.',
              typed=True),
         turn('かいさつはあれです。', 'はい、わかりました。ありがとうございます。', ['あれはえきですか。', 'いいえ、でぐちです。'],
              'Gerbang tiketnya kelihatan.', 'You can see the ticket gate.'),
     ], them='petugas')

# Tahap Di Toko: membayar di kasir konbini.
chat('f-u13', 'toko',
     'Kamu belanja di konbini. {nama} kasirnya.',
     "You're shopping at a konbini. {nama} is the cashier.", [
         turn('いらっしゃいませ。', 'おにぎりとおちゃをください。', ['ふくろは？', 'あたためますか。'],
              'Kamu mau membeli nasi kepal dan teh.', 'You want to buy a rice ball and tea.'),
         turn('おにぎり、あたためますか。', 'はい、おねがいします。', ['いいえ、さんえんです。', 'レシートは？'],
              'Kamu mau nasi kepalnya hangat.', 'You want your rice ball warm.', typed=True),
         turn('ふくろは？', 'ふくろはだいじょうぶです。', ['ふくろはさんえんです。', 'カード、どうぞ。'],
              'Kamu membawa tas sendiri.', 'You brought your own bag.', typed=True),
         turn('ぜんぶでよんひゃくえんです。', 'カード、いいですか。', ['おにぎりです。', 'このパンはいくらですか。'],
              'Kamu mau membayar pakai kartu.', 'You want to pay by card.'),
         turn('はい、カード、だいじょうぶです。', 'じゃ、カード、おねがいします。', ['レシートは？', 'ふくろ、おねがいします。'],
              'Kartu bisa dipakai.', 'Cards are fine.'),
     ], them='celemek')

# Tahap Jalan-jalan: naik taksi ke hotel.
chat('f-u15', 'jalan',
     'Kamu naik taksi. Hotelmu ada di depan stasiun. {nama} sopir taksinya.',
     "You get in a taxi. Your hotel is in front of the station. {nama} is the driver.", [
         turn('どうぞ。', 'えきまえまでおねがいします。', ['ホテルはあそこです。', 'バスはやすいです。'],
              'Kamu menyebut tujuanmu.', 'You tell the driver where to go.', typed=True,
              also=['ホテルまでおねがいします。']),
         turn('はい、えきまえまでです。', 'えきまえまでいくらですか。', ['いいえ、タクシーです。', 'じてんしゃです。'],
              'Kamu ingin tahu ongkosnya.', 'You want to know the fare.'),
         turn('にせんえんです。', 'はい、わかりました。', ['いいえ、タクシーです。', 'くるまはあそこです。'],
              'Ongkosnya pas dengan uangmu.', 'You have enough for the fare.'),
         turn('ホテルはあそこです。', 'ここでいいです。', ['ホテルはどこですか。', 'くるまですか、じてんしゃですか。'],
              'Hotelnya sudah kelihatan. Kamu mau turun di sini.', 'You can see the hotel. You want to get out here.',
              typed=True),
         turn('おつり、どうぞ。', 'おつり、ありがとうございます。', ['えきまでおねがいします。', 'バスはどこですか。'],
              'Kamu membayar, lalu {nama} memberi kembalian.', 'You pay, and {nama} gives you your change.'),
     ])
