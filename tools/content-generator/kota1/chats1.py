# Naskah obrolan kucing Kota 1 (Fukuoka), satu per unit. Aturannya sama dengan mnn1/chats.py; kalimatnya hanya
# dari pelajaran unit itu dan sebelumnya, jadi hurufnya juga sudah dikenalkan.
from core import *

chat('k1-u1', 'restoran',
     'Siang hari di kedai kecil dekat stasiun. {nama} pemilik kedainya, dan kamu lapar.',
     "Midday at a small food stall near the station. {nama} runs the stall, and you're hungry.", [
         turn('いらっしゃいませ。', 'すみません、おちゃをください。', ['どうぞ。', 'はい、そうです。'],
              'Kamu mau minum teh dulu.', 'You want some tea first.'),
         turn('どうぞ。', 'すし、おねがいします。', ['みずですか。', 'いいえ、さかなです。'],
              'Sekarang kamu mau pesan sushi.', 'Now you want to order sushi.', typed=True,
              also=['すしをください。']),
         turn('おいしいですか。', 'はい、おいしいです。', ['いいえ、おちゃです。', 'いらっしゃいませ。'],
              'Sushinya enak sekali.', 'The sushi is delicious.', typed=True),
         turn('みずですか。', 'いいえ、おちゃです。', ['はい、すしです。', 'うどん、おねがいします。'],
              'Gelasmu berisi teh.', 'Your glass has tea in it.'),
     ], them='celemek')

chat('k1-u2', 'rumah',
     'Pagi hari di rumah. {nama} teman serumahmu yang baru bangun.',
     'Morning at home. {nama} is your housemate, just out of bed.', [
         turn('おはようございます。', 'おはようございます。', ['こんばんは。', 'おやすみなさい。']),
         turn('げんきですか。', 'はい、げんきです。', ['ごめんなさい。', 'ごちそうさまでした。'], typed=True),
         turn('いただきます。', 'いただきます。', ['ごちそうさまでした。', 'さようなら。'],
              'Kalian mau mulai sarapan.', "You're about to start breakfast."),
         turn('ごめんなさい。', 'だいじょうぶです。', ['いいえ、どういたしまして。', 'いただきます。'],
              '{nama} tidak sengaja menumpahkan sedikit teh. Kamu tidak apa-apa.',
              '{nama} spills a little tea by accident. You are fine.', typed=True),
     ])

chat('k1-u3', 'toko',
     'Kamu mampir ke toko barang kecil. {nama} pegawai tokonya.',
     'You drop by a small goods shop. {nama} works there.', [
         turn('いらっしゃいませ。', 'すみません、これはなんですか。', ['それはかさです。', 'あれはかばんです。'],
              'Kamu menunjuk benda aneh di rak.', 'You point at an odd thing on the shelf.'),
         turn('それはかさです。', 'じゃ、それをください。', ['これはかさじゃないです。', 'このくつですか。'],
              'Kamu memang perlu payung.', 'You do need an umbrella.', typed=True, also=['じゃ、これをください。']),
         turn('それはかさですか、かばんですか。', 'かさです。', ['いいえ、すしじゃないです。', 'このとけいですか。'],
              '{nama} menunjuk barang yang kamu pegang. Itu payung.',
              '{nama} points at what you are holding. It is an umbrella.', typed=True),
         turn('ありがとうございます。', 'どうも。', ['いらっしゃいませ。', 'これはなんですか。']),
     ], them='celemek')

chat('k1-u4', 'toko',
     'Kamu belanja buah di pasar pagi. {nama} penjual buahnya.',
     'You are buying fruit at the morning market. {nama} is the fruit seller.', [
         turn('いらっしゃいませ。', 'すみません、これはいくらですか。', ['ひゃくえんです。', 'やすいです。'],
              'Kamu menunjuk apel.', 'You point at the apples.'),
         turn('ひゃくえんです。', 'やすいです。', ['いいえ、はちです。', 'それはいくらですか。'],
              'Seratus yen itu murah.', 'A hundred yen is cheap.', typed=True),
         turn('みかんはいくらですか。', 'ごひゃくえんです。', ['いいえ、やすいです。', 'たかいですか。'],
              'Kali ini {nama} menguji kamu. Harga jeruk tertulis 500 yen.',
              'This time {nama} quizzes you. The oranges say 500 yen.', typed=True),
         turn('ごひゃくえんですか。', 'はい、ごひゃくえんです。', ['いいえ、せんえんです。', 'じゃ、りんごをください。']),
     ], them='celemek')

chat('k1-u5', 'taman',
     'Sore hari di taman kota. {nama} duduk di bangku sebelahmu lalu menyapa. Kamu pelajar dari Indonesia.',
     "A late afternoon in the city park. {nama} sits on the bench next to you and says hi. You're a student from Indonesia.", [
         turn('はじめまして。', 'よろしくおねがいします。', ['あのひとはたなかさんです。', 'こんばんは、キムさん。']),
         turn('インドネシアじんですか。', 'はい、インドネシアじんです。',
              ['いいえ、キムです。', 'たなかさんはにほんじんです。'], typed=True, also=['はい、そうです。']),
         turn('がくせいですか。', 'はい、がくせいです。', ['いいえ、やまだです。', 'こちらはたなかさんです。']),
         turn('あのひとはだれですか。', 'あのひとはやまださんです。', ['たなかさんはかんこくじんじゃないです。', 'わたしはインドネシアじんです。'],
              'Dia menunjuk temanmu, Bu Yamada.', 'They point at your friend, Ms. Yamada.'),
         turn('やまださんはにほんじんですか。', 'はい、そうです。', ['いいえ、キムです。', 'わたしはインドネシアじんです。'],
              'Bu Yamada memang orang Jepang.', 'Ms. Yamada really is Japanese.', typed=True),
     ])

chat('k1-u6', 'rumah',
     'Temanmu {nama} mampir ke rumahmu dan melihat foto keluargamu.',
     'Your friend {nama} visits your home and looks at your family photos.', [
         turn('これはだれのですか。', 'わたしのです。', ['ともだちのいぬです。', 'ちちはいしゃです。'],
              '{nama} memegang HP-mu.', '{nama} is holding your phone.', typed=True,
              also=['はい、わたしのです。']),
         turn('あのいぬはだれのですか。', 'ともだちのいぬです。', ['わたしのかぞくです。', 'はははせんせいです。'],
              'Anjing di foto itu punya temanmu.', "The dog in the photo is your friend's."),
         turn('ともだちもがくせいですか。', 'いいえ、ともだちはせんせいです。', ['わたしもがくせいです。', 'これもわたしのです。'],
              'Temanmu itu guru.', 'That friend is a teacher.', typed=True),
         turn('このかばんはキムさんのですか。', 'はい、キムさんのです。', ['わたしのかぞくです。', 'ともだちのいぬです。'],
              'Tas di sofa memang punya Mas Kim yang tadi mampir.', 'The bag on the sofa really is Kim\'s, who dropped by earlier.'),
     ])

chat('k1-u7', 'restoran',
     'Kamu duduk di kafe dekat stasiun. {nama} pelayan kafenya.',
     'You sit down at a cafe near the station. {nama} is the server.', [
         turn('いらっしゃいませ。', 'すみません、メニューをください。', ['コーヒーです。', 'このケーキはいくらですか。']),
         turn('コーヒーですか、おちゃですか。', 'コーヒーです。', ['おちゃです。', 'パンです。'],
              'Kamu mau kopi.', 'You want coffee.', typed=True, also=['コーヒー、おねがいします。']),
         turn('どうぞ。', 'ケーキもおねがいします。', ['ごひゃくえんです。', 'コーヒーはいくらですか。'],
              'Kamu mau tambah kue.', 'You want some cake too.', typed=True),
         turn('コーヒーはいくらですか。', 'ごひゃくえんです。', ['コーヒーですか、おちゃですか。', 'いらっしゃいませ。'],
              '{nama} bercanda menanyakan harga kopi. Di menu tertulis 500 yen.',
              '{nama} jokingly asks the price of the coffee. The menu says 500 yen.'),
     ], them='celemek')

chat('k1-u8', 'stasiun',
     'Kamu baru keluar dari kereta. {nama} petugas stasiun yang ramah.',
     'You just got off the train. {nama} is a friendly station worker.', [
         turn('こんにちは。', 'すみません、トイレはどこですか。', ['トイレはあそこです。', 'ここはホテルです。'],
              'Kamu mau ke toilet dulu.', 'You want to use the restroom first.'),
         turn('トイレはあそこです。', 'どうもありがとうございます。', ['いいえ、トイレはそこです。', 'でぐちはどこですか。']),
         turn('いいえ、どういたしまして。', 'すみません、ホテルはどこですか。', ['ホテルはあそこです。', 'えきはあそこです。'],
              'Sesudah itu kamu mencari hotel.', 'After that, you look for the hotel.', typed=True),
         turn('ホテルはあそこです。', 'でぐちはどこですか。', ['くるまはそこです。', 'ここはびょういんです。'],
              'Untuk ke hotel, kamu perlu pintu keluar.', 'To get to the hotel, you need the exit.', typed=True),
     ], them='petugas')
