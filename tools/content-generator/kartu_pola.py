"""Isi kartu "Pola baru": kegunaan pola dan baris cara pakainya.

Tiap pola punya `use` (kapan dipakai, dalam satu kalimat biasa) dan baris aturan, satu per baris:
- "label: A → B": perubahan bentuk; bagian B yang berbeda dari A diberi warna otomatis.
- "label: teks Jepang": satu bentuk; bagian dalam [ ] diberi warna.
- baris lain (ada huruf Latin sesudah titik dua): catatan kecil.
Tanpa singkatan seperti いA, なA, N, atau V; pakai kata contoh.
"""

# (paw, kunci pola): (kegunaan id, kegunaan en, aturan id, aturan en)
KARTU = {
    (3, 'kosoa'): (
        'Buat nunjuk benda',
        'To point at things',
        'Dekat aku: [これ]\nDekat kamu: [それ]\nJauh dari kita: [あれ]',
        'Near me: [これ]\nNear you: [それ]\nFar from us: [あれ]',
    ),
    (3, 'ask'): (
        'Buat tanya "apa" dan "yang mana"',
        'To ask "what" and "which one"',
        'Apa: [何]ですか\nYang mana: [どれ]ですか',
        'What: [何]ですか\nWhich one: [どれ]ですか',
    ),
    (3, 'kono'): (
        'Nunjuk benda sambil sebut namanya',
        'Point at a thing and name it',
        'Ini: [この]本\nItu: [その]本\nYang di sana: [あの]人',
        'This: [この]本\nThat: [その]本\nOver there: [あの]人',
    ),
    (4, 'tsu'): (
        'Buat menghitung benda',
        'To count things',
        'Satu, dua, tiga: [ひとつ]、[ふたつ]、[みっつ]\nBerapa: [いくつ]ですか',
        'One, two, three: [ひとつ]、[ふたつ]、[みっつ]\nHow many: [いくつ]ですか',
    ),
    (4, 'counter'): (
        'Hitung benda tipis & panjang',
        'Count flat and long things',
        'Benda tipis: かみは二[まい]\nBenda panjang: ペンは一[本]',
        'Flat things: かみは二[まい]\nLong things: ペンは一[本]',
    ),
    (4, 'people'): (
        'Buat menghitung orang',
        'To count people',
        'Satu dan dua orang: [一人]、[二人]\nTiga orang ke atas: 三[人]',
        'One and two people: [一人]、[二人]\nThree or more: 三[人]',
    ),
    (5, 'price'): (
        'Buat tanya dan bilang harga',
        'To ask and say prices',
        'Tanya harga: [いくら]ですか\nHarganya: 千[円]',
        'Ask: [いくら]ですか\nThe price: 千[円]',
    ),
    (5, 'order'): (
        'Buat minta atau pesan sesuatu',
        'To ask for or order something',
        'Pesan barang: [をください]\nPakai jumlah: 二つ[ください]',
        'Order a thing: [をください]\nWith a number: 二つ[ください]',
    ),
    (5, 'only'): (
        'Buat bilang "cuma itu saja"',
        'To say "just that"',
        'Teh saja: お茶[だけ]\nAir saja: 水[だけ]',
        'Just tea: お茶[だけ]\nJust water: 水[だけ]',
    ),
    (6, 'masu'): (
        'Buat bilang kegiatan dengan sopan',
        'To say what you do, politely',
        'Makan: 食べる → 食べます\nMinum: のむ → のみます',
        'Eat: 食べる → 食べます\nDrink: のむ → のみます',
    ),
    (6, 'object'): (
        'Bilang apa yang dimakan/diminum',
        'Say what you eat or drink',
        'Yang dimakan: 魚[を]\nYang diminum: お茶[を]',
        'What you eat: 魚[を]\nWhat you drink: お茶[を]',
    ),
    (6, 'ask'): (
        'Buat bertanya "apakah kamu …?"',
        'To ask "do you …?"',
        'Tanya: 食べます → 食べます[か]',
        'Ask: 食べます → 食べます[か]',
    ),
    (7, 'i-adj'): (
        'Buat bilang sifat sesuatu',
        'To describe something',
        'Kata sifat い: おいしい → おいしい[です]\nKata sifat い: からい → からい[です]',
        'い-adjective: おいしい → おいしい[です]\nい-adjective: からい → からい[です]',
    ),
    (7, 'na-adj'): (
        'Bilang sifat dengan kata sifat な',
        'Describe with a な-adjective',
        'Kata sifat な: 静か → 静か[です]\nKata sifat な: にぎやか → にぎやか[です]',
        'な-adjective: 静か → 静か[です]\nな-adjective: にぎやか → にぎやか[です]',
    ),
    (7, 'donna'): (
        'Buat tanya "seperti apa?"',
        'To ask "what is it like?"',
        'Tanya: [どんな]店ですか',
        'Ask: [どんな]店ですか',
    ),
    (7, 'part'): (
        'Bilang bagian yang punya sifat itu',
        'Say which part has that trait',
        'Topiknya: この店[は]\nBagiannya: ラーメン[が]おいしいです',
        'Topic: この店[は]\nThe part: ラーメン[が]おいしいです',
    ),
    (8, 'aru'): (
        'Buat bilang ada benda',
        'To say a thing is there',
        'Benda: [があります]\nMakhluk hidup pakai います',
        'Things: [があります]\nLiving things take います',
    ),
    (8, 'iru'): (
        'Buat bilang ada orang atau hewan',
        'To say a person or animal is there',
        'Orang dan hewan: [がいます]\nBenda pakai あります',
        'People and animals: [がいます]\nThings take あります',
    ),
    (9, 'ni-ga'): (
        'Buat bilang ada apa di suatu tempat',
        'To say what is in a place',
        'Tempatnya dulu: つくえの上[に]\nLalu bendanya: 本[があります]',
        'Place first: つくえの上[に]\nThen the thing: 本[があります]',
    ),
    (9, 'wa-ni'): (
        'Buat bilang sesuatu ada di mana',
        'To say where something is',
        'Bendanya dulu: ねこ[は]\nLalu tempatnya: 部屋[にいます]',
        'Thing first: ねこ[は]\nThen the place: 部屋[にいます]',
    ),
    (9, 'doko'): (
        'Buat tanya tempat',
        'To ask where',
        'Tanya tempat: [どこ]ですか\nDi sana: [あそこ]',
        'Ask: [どこ]ですか\nOver there: [あそこ]',
    ),
    (10, 'ji'): (
        'Buat bilang jam',
        'To tell the time',
        'Jam satu: 一[時]\nSetengah: 一時[半]\nJam berapa: [何時]',
        "One o'clock: 一[時]\nHalf past: 一時[半]\nWhat time: [何時]",
    ),
    (10, 'when'): (
        'Bilang kapan melakukan sesuatu',
        'Say when you do something',
        'Pakai jam: 六時[に]\nKata waktu tanpa に: 明日',
        'Clock time: 六時[に]\nTime words take no に: 明日',
    ),
    (10, 'date'): (
        'Buat menyebut bulan',
        'To name the month',
        'Bulan Maret: 三[月]\nBulan apa: [何月]ですか',
        'March: 三[月]\nWhich month: [何月]ですか',
    ),
    (10, 'age'): (
        'Buat bilang dan tanya umur',
        'To say and ask age',
        'Tanya umur: [なんさい]\nDua puluh tahun: [はたち]',
        'Ask: [なんさい]\nTwenty years old: [はたち]',
    ),
    (11, 'freq'): (
        'Buat bilang kebiasaan sehari-hari',
        'To talk about daily habits',
        'Setiap pagi: [毎朝]\nSetiap malam: [まいばん]',
        'Every morning: [毎朝]\nEvery night: [まいばん]',
    ),
    (11, 'masen'): (
        'Bilang tidak melakukan sesuatu',
        "Say you do not do something",
        'Minum: 飲みます → 飲みません\nNonton: 見ます → 見ません',
        'Drink: 飲みます → 飲みません\nWatch: 見ます → 見ません',
    ),
    (11, 'amari'): (
        'Bilang jarang melakukan sesuatu',
        'Say you seldom do something',
        'Jarang: [あまり] … [ません]',
        'Seldom: [あまり] … [ません]',
    ),
    (12, 'kara'): (
        'Buat bilang mulai dan sampai kapan',
        'To say from when until when',
        'Dari Sabtu: 土曜日[から]\nSampai Minggu: 日曜日[まで]',
        'From Saturday: 土曜日[から]\nUntil Sunday: 日曜日[まで]',
    ),
    (12, 'goro'): (
        'Bilang waktu atau lama kira-kira',
        'Give a rough time or duration',
        'Sekitar jam enam: 六時[ごろ]\nSekitar satu jam: 一時間[くらい]',
        "About six o'clock: 六時[ごろ]\nAbout one hour: 一時間[くらい]",
    ),
    (12, 'itsu'): (
        'Buat tanya kapan',
        'To ask when',
        'Tanya waktu: [いつ]ですか',
        'Ask: [いつ]ですか',
    ),
    (13, 'i-n'): (
        'Buat menyebut benda beserta sifatnya',
        'To name a thing with its quality',
        'Kemeja merah: [赤い]シャツ\nTopi putih: [白い]ぼうし',
        'Red shirt: [赤い]シャツ\nWhite hat: [白い]ぼうし',
    ),
    (13, 'na-n'): (
        'Sebut benda dengan kata sifat な',
        'Name a thing with a な-adjective',
        'Kata sifat な: きれい → きれい[な]服\nKata sifat な: 便利 → 便利[な]かばん',
        'な-adjective: きれい → きれい[な]服\nな-adjective: 便利 → 便利[な]かばん',
    ),
    (13, 'iro'): (
        'Buat menyebut warna benda',
        'To give the color of a thing',
        'Nama warna: みどり[の]シャツ',
        'Color noun: みどり[の]シャツ',
    ),
    (14, 'ni-iku'): (
        'Buat bilang pergi ke mana',
        'To say where you go',
        'Ke stasiun: 駅[に]行きます\nKe bank: ぎんこう[に]行きます',
        'To the station: 駅[に]行きます\nTo the bank: ぎんこう[に]行きます',
    ),
    (14, 'he-iku'): (
        'Cara lain bilang arah tujuan',
        'Another way to say where you head',
        'Ke rumah sakit: 病院[へ]\nへ dibaca e, artinya sama dengan に',
        'To the hospital: 病院[へ]\nへ sounds like e and works like に',
    ),
    (14, 'kara-kuru'): (
        'Buat bilang datang dari mana',
        'To say where you come from',
        'Dari Indonesia: インドネシア[から]\nDari stasiun: 駅[から]',
        'From Indonesia: インドネシア[から]\nFrom the station: 駅[から]',
    ),
    (15, 'de-tool'): (
        'Buat bilang naik apa',
        'To say how you travel',
        'Naik kereta: 電車[で]行きます\nNaik pesawat: ひこうき[で]行きます',
        'By train: 電車[で]行きます\nBy plane: ひこうき[で]行きます',
    ),
    (15, 'de-place'): (
        'Bilang di mana kegiatan terjadi',
        'Say where something happens',
        'Di perpustakaan: としょかん[で]\nDi stasiun: 駅[で]',
        'At the library: としょかん[で]\nAt the station: 駅[で]',
    ),
    (15, 'to'): (
        'Buat bilang bersama siapa',
        'To say who you do it with',
        'Pergi dengan teman: 友だち[と]行きます\nPergi dengan ibu: はは[と]行きます',
        'Go with a friend: 友だち[と]行きます\nGo with mom: はは[と]行きます',
    ),
    (16, 'masenka'): (
        'Buat mengajak dengan halus',
        'To invite someone gently',
        'Nonton: 見ます → 見ませんか\nMain tenis: します → しませんか',
        'Watch: 見ます → 見ませんか\nPlay tennis: します → しませんか',
    ),
    (16, 'mashou'): (
        'Buat bilang "ayo!"',
        'To say "let\'s!"',
        'Nonton: 見ます → 見ましょう\nMakan: 食べます → 食べましょう',
        'Watch: 見ます → 見ましょう\nEat: 食べます → 食べましょう',
    ),
    (16, 'mashouka'): (
        'Tawarkan atau rencanakan bareng',
        'Suggest or plan together',
        'Ketemu: 会います → 会いましょうか',
        'Meet: 会います → 会いましょうか',
    ),
    (16, 'ka'): (
        'Buat bilang "atau"',
        'To say "or"',
        'Kopi atau jus: コーヒー[か]ジュース',
        'Coffee or juice: コーヒー[か]ジュース',
    ),
    (16, 'to-ya'): (
        'Sebut beberapa benda sekaligus',
        'List several things at once',
        'Semuanya: パン[と]たまご\nContohnya saja: おかし[や]ジュース',
        'All of them: パン[と]たまご\nJust examples: おかし[や]ジュース',
    ),
    (17, 'mashita'): (
        'Buat cerita yang sudah terjadi',
        'To tell what already happened',
        'Pergi: 行きます → 行きました\nMakan: 食べます → 食べました',
        'Go: 行きます → 行きました\nEat: 食べます → 食べました',
    ),
    (17, 'masendeshita'): (
        'Bilang tidak melakukannya kemarin',
        "Say you did not do it",
        'Pergi: 行きません → 行きませんでした\nMengerjakan: しません → しませんでした',
        'Go: 行きません → 行きませんでした\nDo: しません → しませんでした',
    ),
    (17, 'kara-kimashita'): (
        'Buat bilang asalmu',
        'To say where you are from',
        'Datang: 来ます → 来ました\nDari mana: [から]来ました',
        'Come: 来ます → 来ました\nFrom where: [から]来ました',
    ),
    (18, 'deshita'): (
        'Buat cerita keadaan yang sudah lewat',
        'To describe how things were',
        'Hujan: 雨です → 雨でした\nLibur: 休みです → 休みでした',
        'Rain: 雨です → 雨でした\nDay off: 休みです → 休みでした',
    ),
    (18, 'janakatta'): (
        'Buat bilang dulu tidak begitu',
        "To say it wasn't so",
        'Kata benda: じゃないです → じゃなかったです',
        'Nouns: じゃないです → じゃなかったです',
    ),
    (19, 'suki'): (
        'Buat bilang suka dan tidak suka',
        'To say what you like and dislike',
        'Suka: おこのみやき[がすきです]\nTidak suka: からい食べ物[がきらいです]',
        'Like: おこのみやき[がすきです]\nDislike: からい食べ物[がきらいです]',
    ),
    (19, 'adj-neg'): (
        'Buat bilang sesuatu “tidak …”',
        'To say something is “not …”',
        'Kata sifat い: からい → からくないです\nKata sifat な: しずか → しずかじゃないです\nKhusus: いい jadi よくないです',
        'い-adjective: からい → からくないです\nな-adjective: しずか → しずかじゃないです\nSpecial: いい becomes よくないです',
    ),
    (19, 'kara-why'): (
        'Buat tanya dan kasih alasan',
        'To ask why and give a reason',
        'Tanya: [どうして]すきですか\nJawab: おいしいです[から]',
        'Ask: [どうして]すきですか\nAnswer: おいしいです[から]',
    ),
    (20, 'itai'): (
        'Buat bilang bagian tubuh yang sakit',
        'To say what hurts',
        'Bagian tubuh: [が痛いです]\nDitanya: [どうしましたか]',
        'Body part: [が痛いです]\nYou may hear: [どうしましたか]',
    ),
    (20, 'i-past'): (
        'Buat cerita sifat yang sudah lewat',
        'To describe how something was',
        'Panas: 暑い → 暑かったです\nTidak dingin: 寒い → 寒くなかったです\nKhusus: いい jadi よかったです',
        'Hot: 暑い → 暑かったです\nNot cold: 寒い → 寒くなかったです\nSpecial: いい becomes よかったです',
    ),
    (20, 'adj-link'): (
        'Buat menyambung dua sifat',
        'To join two qualities',
        'Kata sifat い: 安い → 安くて\nKata sifat な: 静か → 静かで',
        'い-adjective: 安い → 安くて\nな-adjective: 静か → 静かで',
    ),
    (21, 'wakaru'): (
        'Buat bilang kamu paham atau tidak',
        "To say whether you understand",
        'Paham: 日本語[が分かります]\nTidak paham: かんじ[が分かりません]',
        'Understand: 日本語[が分かります]\nDon’t: かんじ[が分かりません]',
    ),
    (21, 'de-lang'): (
        'Bilang pakai bahasa atau huruf apa',
        'Say which language or script',
        'Bahasa Inggris: えいご[で]話します\nHiragana: ひらがな[で]書きます',
        'In English: えいご[で]話します\nIn hiragana: ひらがな[で]書きます',
    ),
    (21, 'ni-learn'): (
        'Bilang belajar dari/mengajar siapa',
        'Say who you learn from or teach',
        'Belajar dari guru: 先生[に]習います\nMengajar teman: 友だち[に]おしえます',
        'Learn from a teacher: 先生[に]習います\nTeach a friend: 友だち[に]おしえます',
    ),
    (22, 'jouzu'): (
        'Buat bilang jago atau kurang jago',
        "To say what you're good or bad at",
        'Jago: 料理[が上手です]\nKurang jago: テニス[が下手です]',
        'Good at: 料理[が上手です]\nBad at: テニス[が下手です]',
    ),
    (22, 'desuga'): (
        'Buat bilang "tapi"',
        'To say "but"',
        'Berat, tapi: 大変です[が]、\nSeru: 楽しいです',
        'Tough, but: 大変です[が]、\nFun: 楽しいです',
    ),
    (23, 'te-kudasai'): (
        'Buat minta tolong dengan sopan',
        'To ask someone politely',
        'Buka: 開けます → 開けてください\nTutup: 閉めます → 閉めてください',
        'Open: 開けます → 開けてください\nClose: 閉めます → 閉めてください',
    ),
    (23, 'te-form'): (
        'Bentuk て untuk minta tolong & pola',
        'The て form for requests & patterns',
        'Menunggu: 待ちます → 待って\nMenulis: 書きます → 書いて\nMembaca: 読みます → 読んで\nPergi: 行きます → 行って',
        'Wait: 待ちます → 待って\nWrite: 書きます → 書いて\nRead: 読みます → 読んで\nGo: 行きます → 行って',
    ),
    (24, 'temoii'): (
        'Buat minta izin',
        'To ask for permission',
        'Duduk: 座って → 座ってもいいですか\nDijawab: はい、いいですよ',
        'Sit: 座って → 座ってもいいですか\nReply: はい、いいですよ',
    ),
    (24, 'tewa-ikemasen'): (
        'Buat bilang sesuatu dilarang',
        'To say something is not allowed',
        'Masuk: 入って → 入ってはいけません\nFoto: とって → とってはいけません',
        'Enter: 入って → 入ってはいけません\nPhotos: とって → とってはいけません',
    ),
    (24, 'te-seq'): (
        'Buat menyebut langkah satu per satu',
        'To give steps in order',
        'Keluar dulu: 東口を[出て]、\nLalu belok: 右にまがってください',
        'Go out first: 東口を[出て]、\nThen turn: 右にまがってください',
    ),
    (25, 'te-imasu'): (
        'Bilang yang sedang terjadi',
        'Say what is happening now',
        'Menulis: 書いて → 書いています\nHujan turun: 降って → 降っています',
        'Writing: 書いて → 書いています\nRaining: 降って → 降っています',
    ),
    (25, 'te-state'): (
        'Bilang keadaan yang berlangsung',
        'Describe an ongoing state',
        'Tinggal: 住んで → 住んでいます\nMemakai kacamata: かけて → かけています',
        'Live: 住んで → 住んでいます\nWear glasses: かけて → かけています',
    ),
    (25, 'shitte'): (
        'Buat bilang tahu atau tidak tahu',
        "To say you know or don't",
        'Tahu: [知っています]\nTidak tahu: [知りません]\nBukan 知っていません',
        'Know: [知っています]\nDon’t know: [知りません]\nNot 知っていません',
    ),
    (26, 'hoshii'): (
        'Buat bilang barang yang kamu mau',
        'To say what thing you want',
        'Kamera baru: 新しいカメラ[がほしいです]\nHadiah: プレゼント[がほしいです]',
        'A new camera: 新しいカメラ[がほしいです]\nA present: プレゼント[がほしいです]',
    ),
    (26, 'tai'): (
        'Bilang yang mau atau tidak mau',
        "Say what you want to do or not",
        'Mau: 行きます → 行きたいです\nTidak mau: 行きます → 行きたくないです',
        'Want to: 行きます → 行きたいです\nDon’t want to: 行きます → 行きたくないです',
    ),
    (26, 'ni-iku'): (
        'Bilang pergi untuk melakukan apa',
        'Say what you go somewhere to do',
        'Belanja: 買い物[に行きます]\nMakan: 食べます → 食べに行きます',
        'Shopping: 買い物[に行きます]\nEat: 食べます → 食べに行きます',
    ),
    (27, 'yori'): (
        'Buat membandingkan dua hal',
        'To compare two things',
        'Lebih cepat dari bus: バス[より]はやい\nLebih sulit dari hiragana: ひらがな[より]むずかしい',
        'Faster than a bus: バス[より]はやい\nHarder than hiragana: ひらがな[より]むずかしい',
    ),
    (27, 'dochira'): (
        'Buat tanya pilih yang mana dari dua',
        'To ask which of two',
        'Tanya: [どちら]がすき\nJawab: 冬[のほう]',
        'Ask: [どちら]がすき\nAnswer: 冬[のほう]',
    ),
    (27, 'ichiban'): (
        'Bilang yang paling dari sekelompok',
        'Say which is most in a group',
        'Dari semua musim: きせつ[の中で]\nPaling suka: 春が[いちばん]すき',
        'Of all seasons: きせつ[の中で]\nLike most: 春が[いちばん]すき',
    ),
    (28, 'naide'): (
        'Minta orang jangan melakukan …',
        'Ask someone not to do something',
        'Lupa: 忘れない → 忘れないでください\nKhawatir: しない → しないでください',
        'Forget: 忘れない → 忘れないでください\nWorry: しない → しないでください',
    ),
    (28, 'nakereba'): (
        'Buat bilang sesuatu harus dilakukan',
        'To say something must be done',
        'Ganti ない: 飲まない → 飲まなければ\nLalu tutup: 飲まなければ[なりません]',
        'Swap ない: 飲まない → 飲まなければ\nThen add: 飲まなければ[なりません]',
    ),
    (28, 'nakutemo'): (
        'Bilang sesuatu tidak perlu',
        "Say something is not needed",
        'Bayar: はらわない → はらわなくてもいい\nLepas sepatu: ぬがない → ぬがなくてもいい',
        'Pay: はらわない → はらわなくてもいい\nTake off shoes: ぬがない → ぬがなくてもいい',
    ),
    (29, 'koto-dekiru'): (
        'Bilang kamu bisa melakukan …',
        'Say you can do something',
        'Berenang: およぐ → およぐことができます\nTidak bisa: できます jadi できません',
        'Swim: およぐ → およぐことができます\nCan’t: できます becomes できません',
    ),
    (29, 'shumi-koto'): (
        'Buat cerita hobimu',
        'To talk about your hobby',
        'Hobiku: しゅみは\nMengumpulkan prangko: 切手を集める[事です]',
        'My hobby: しゅみは\nCollecting stamps: 切手を集める[事です]',
    ),
    (29, 'mae-ni'): (
        'Bilang lakukan sebelum hal lain',
        'Say what you do before something',
        'Sebelum tidur: 寝る[前に]\nSebelum makan: 食事[の前に]',
        'Before sleeping: 寝る[前に]\nBefore a meal: 食事[の前に]',
    ),
    (30, 'ta-koto'): (
        'Buat cerita pengalaman',
        'To talk about experiences',
        'Pernah pergi: 行った[ことがあります]\nPernah memakai: 着た[ことがあります]',
        'Have been: 行った[ことがあります]\nHave worn: 着た[ことがあります]',
    ),
    (30, 'tari-tari'): (
        'Buat sebut beberapa kegiatan sebagai contoh',
        'To list a few activities as examples',
        'Membaca: 読んだ → 読んだり\nMelihat: 見た → 見たり\nTutup dengan します: 読んだり見たり[します]',
        'Read: 読んだ → 読んだり\nSee: 見た → 見たり\nEnd with します: 読んだり見たり[します]',
    ),
    (30, 'te-kara'): (
        'Buat bilang "setelah itu, baru …"',
        'To say "after that, then …"',
        'Setelah makan: 食べて[から]、\nMinum obat: 薬を飲みます',
        'After eating: 食べて[から]、\nTake medicine: 薬を飲みます',
    ),
    (30, 'ni-naru'): (
        'Buat bilang sesuatu berubah jadi …',
        'To say something becomes …',
        'Kata sifat い: あたたかい → あたたかくなります\nKata sifat な: 上手 → 上手になります',
        'い-adjective: あたたかい → あたたかくなります\nな-adjective: 上手 → 上手になります',
    ),
    (31, 'futsuu-v'): (
        'Buat ngobrol santai dengan teman',
        'To talk casually with friends',
        'Pergi: 行きます → 行く\nTidak pergi: 行きません → 行かない\nSudah pergi: 行きました → 行った',
        'Go: 行きます → 行く\nNot go: 行きません → 行かない\nWent: 行きました → 行った',
    ),
    (31, 'futsuu-adj'): (
        'Bilang sifat & keadaan santai',
        'Describe things casually',
        'Kata sifat い: おいしかったです → おいしかった\nKata benda: 雨でした → 雨だった',
        'い-adjective: おいしかったです → おいしかった\nNouns: 雨でした → 雨だった',
    ),
    (31, 'futsuu-q'): (
        'Buat tanya jawab santai',
        'To ask and answer casually',
        'Tanya: cukup naikkan nada, tanpa か\nIya: [うん]\nNggak: [ううん]',
        'Ask: just raise your tone, no か\nYeah: [うん]\nNope: [ううん]',
    ),
    (32, 'mod-past'): (
        'Jelaskan benda dari kejadian lalu',
        'Describe a thing by what happened',
        'Foto yang aku ambil: [とった]写真\nOleh-oleh yang aku beli: [買った]おみやげ',
        'The photo I took: [とった]写真\nThe gift I bought: [買った]おみやげ',
    ),
    (32, 'mod-state'): (
        'Tunjuk orang lewat pakaian/keadaan',
        "Point out someone by appearance",
        'Yang memakai kimono: 着物を[着ている]人\nYang berkacamata: めがねを[かけている]人',
        'In a kimono: 着物を[着ている]人\nWith glasses: めがねを[かけている]人',
    ),
    (32, 'mod-plain'): (
        'Bilang waktu atau janji sesuatu',
        'Talk about time or plans',
        'Waktu untuk makan: [食べる]時間\nJanji ketemu: [会う]やくそく',
        'Time to eat: [食べる]時間\nA plan to meet: [会う]やくそく',
    ),
    (33, 'toki-clause'): (
        'Buat bilang "saat …"',
        'To say "when …"',
        'Saat kesepian: さびしい[時]\nSaat hujan: 雨[の時]',
        'When lonely: さびしい[時]\nWhen it rains: 雨[の時]',
    ),
    (33, 'to-cond'): (
        'Bilang yang pasti terjadi lanjut',
        'Say what always happens next',
        'Kalau ditekan: ボタンをおす[と]、\nTiket keluar: きっぷが出ます',
        'Press it, and: ボタンをおす[と]、\nA ticket comes out: きっぷが出ます',
    ),
    (33, 'douyatte'): (
        'Buat tanya caranya',
        'To ask how to do something',
        'Cara beli: [どうやって]買いますか\nCara ke stasiun: [どうやって]行きますか',
        'How to buy: [どうやって]買いますか\nHow to get there: [どうやって]行きますか',
    ),
    (34, 'give-receive'): (
        'Buat bilang memberi dan menerima',
        'To talk about giving and receiving',
        'Aku memberi: 母に[あげました]\nAku menerima: 友だちに[もらいました]\nAku diberi: おばあさんが[くれました]',
        'I gave: 母に[あげました]\nI received: 友だちに[もらいました]\nGiven to me: おばあさんが[くれました]',
    ),
    (34, 'te-ageru-morau'): (
        'Bilang membantu atau dibantu',
        'Say you helped or got help',
        'Aku bantu: 貸して → 貸してあげました\nAku dibantu: おしえて → おしえてもらいました',
        'I helped: 貸して → 貸してあげました\nI got help: おしえて → おしえてもらいました',
    ),
    (34, 'te-kureru'): (
        'Berterima kasih atas kebaikan',
        "Thank someone for their kindness",
        'Orangnya: 友だち[が]\nMembawakan untukku: 持って → 持ってくれました',
        'The person: 友だち[が]\nCarried it for me: 持って → 持ってくれました',
    ),
    (35, 'to-omou'): (
        'Buat bilang pendapatmu',
        'To give your opinion',
        'Akan hujan: 降る → 降ると思います\nIndah: きれい → きれいだと思います',
        'It will rain: 降る → 降ると思います\nPretty: きれい → きれいだと思います',
    ),
    (35, 'to-iu'): (
        'Buat menyampaikan kata orang lain',
        'To pass on what someone said',
        'Ibu bilang: 母は\nBesok hujan: 雨だ → 雨だと言いました',
        'My mother said: 母は\nRain tomorrow: 雨だ → 雨だと言いました',
    ),
    (35, 'deshou-q'): (
        'Buat bilang "…, kan?"',
        'To say "…, right?"',
        'Dingin, kan: 寒い → 寒いでしょう？\nBerat, kan: 大変 → 大変でしょう？',
        'Cold, right: 寒い → 寒いでしょう？\nTough, right: 大変 → 大変でしょう？',
    ),
    (36, 'tara-cond'): (
        'Bilang "kalau …" atau "sesudah …"',
        'Say "if …" or "once …"',
        'Kalau sampai: 着いた → 着いたら\nKalau hujan: 降った → 降ったら',
        'Once I arrive: 着いた → 着いたら\nIf it rains: 降った → 降ったら',
    ),
    (36, 'temo-conc'): (
        'Buat bilang "walaupun …"',
        'To say "even if …"',
        'Walaupun hujan: 降って → 降っても\nWalaupun sulit: むずかしい → むずかしくても',
        'Even if it rains: 降って → 降っても\nEven if hard: むずかしい → むずかしくても',
    ),
    (36, 'hiroshima-bye'): (
        'Buat pamit dengan hangat',
        'To say goodbye warmly',
        'Sedih, tapi: さびしいです[が]、\nKetemu lagi, ya: また[会いましょう]',
        'Sad, but: さびしいです[が]、\nLet’s meet again: また[会いましょう]',
    ),
    (37, 'ndesu'): (
        'Buat menjelaskan keadaan atau alasan',
        'To explain a situation or reason',
        'Lapar: 空いた → 空いたんです\nTersesat: まよった → まよったんです',
        'Hungry: 空いた → 空いたんです\nLost: まよった → まよったんです',
    ),
    (37, 'ndesuka'): (
        'Buat tanya ada apa atau kenapa',
        "To ask what's going on",
        'Tanya keadaan: 行く → 行くんですか\nAda apa: [どうした]',
        "Ask about it: 行く → 行くんですか\nWhat's wrong: [どうした]",
    ),
    (38, 'ndesuga'): (
        'Buat membuka permintaan dengan halus',
        'To lead into a request softly',
        'Pembuka: 行きたい[んですが]、\nPertanyaan: 乗り場はどこですか',
        'Lead-in: 行きたい[んですが]、\nQuestion: 乗り場はどこですか',
    ),
    (38, 'kanou'): (
        'Bilang kamu bisa melakukan …',
        'Say you can do something',
        'Membaca: 読みます → 読めます\nMembuat: 作ります → 作れます',
        'Read: 読みます → 読めます\nMake: 作ります → 作れます',
    ),
    (39, 'kanou-neg'): (
        'Buat bilang kamu tidak bisa',
        "To say you can't",
        'Makan: 食べられます → 食べられません\nMembaca: 読めます → 読めません',
        'Eat: 食べられます → 食べられません\nRead: 読めます → 読めません',
    ),
    (39, 'mou-kanou-neg'): (
        'Buat bilang sudah tidak sanggup lagi',
        "To say you can't anymore",
        'Sudah tidak bisa: [もう]食べられません\nTawaran: [よかったら]どうぞ',
        "Can't anymore: [もう]食べられません\nOffer: [よかったら]どうぞ",
    ),
    (40, 'nagara'): (
        'Buat bilang dua kegiatan sekaligus',
        'To say you do two things at once',
        'Sambil dengar: 聞きます → 聞きながら\nSambil minum: 飲みます → 飲みながら',
        'While listening: 聞きます → 聞きながら\nWhile drinking: 飲みます → 飲みながら',
    ),
    (40, 'shi-shi'): (
        'Buat menyebut beberapa alasan',
        'To list several reasons',
        'Tenang: 静かだ[し]、\nAda Wi-Fi juga: ワイファイもある[し]',
        'Quiet: 静かだ[し]、\nHas Wi-Fi too: ワイファイもある[し]',
    ),
    (41, 'soreni-kara'): (
        'Tambah alasan & bilang "karena"',
        'Add a point and say "because"',
        'Lagipula: [それに]静かです\nKarena tenang: 静かだ[から]、',
        'Besides: [それに]静かです\nBecause it’s quiet: 静かだ[から]、',
    ),
    (41, 'te-arimasu'): (
        'Bilang sesuatu sudah disiapkan',
        'Say something was set up',
        'Dibuka: 開けて → 開けてあります\nDitaruh: 置いて → 置いてあります',
        'Left open: 開けて → 開けてあります\nPut out: 置いて → 置いてあります',
    ),
    (42, 'te-okimasu'): (
        'Lakukan sesuatu untuk persiapan',
        'Do something ahead of time',
        'Beli dulu: 買って → 買っておきます\nPesan dulu: よやくして → よやくしておきます',
        'Buy ahead: 買って → 買っておきます\nBook ahead: よやくして → よやくしておきます',
    ),
    (42, 'te-shimaimashita'): (
        'Bilang "aduh, kejadian" / habis',
        'Say "oops" or "all done"',
        'Ketinggalan: 忘れて → 忘れてしまいました\nHabis dimakan: 食べて → 食べてしまいました',
        'Forgot: 忘れて → 忘れてしまいました\nAte it all: 食べて → 食べてしまいました',
    ),
    (43, 'ikou'): (
        'Buat ngajak santai atau bilang niat',
        'To invite casually or state a plan',
        'Ayo pergi: 行きます → 行こう\nBerniat: 行こう[と思っています]',
        "Let's go: 行きます → 行こう\nI intend to: 行こう[と思っています]",
    ),
    (43, 'tsumori'): (
        'Buat bilang rencanamu',
        'To say what you plan to do',
        'Berencana pergi: 行く[つもりです]\nBerencana menginap: とまる[つもりです]',
        'Plan to go: 行く[つもりです]\nPlan to stay: とまる[つもりです]',
    ),
    (44, 'te-mimasu'): (
        'Buat bilang mau mencoba sesuatu',
        'To say you will try something',
        'Coba buat: 作って → 作ってみます\nMumpung ke sini: [せっかく]だから',
        'Try making: 作って → 作ってみます\nSince I’m here: [せっかく]だから',
    ),
    (44, 'ta-hou-ga-ii'): (
        'Buat kasih saran',
        'To give advice',
        'Minum obat: 飲んだ → 飲んだほうがいいです\nIstirahat: 休んだ → 休んだほうがいいです',
        'Take medicine: 飲んだ → 飲んだほうがいいです\nRest: 休んだ → 休んだほうがいいです',
    ),
    (45, 'nai-hou-ga-ii'): (
        'Saran supaya jangan melakukan …',
        "Advise against doing something",
        'Jangan memaksa: しない[ほうがいい]\nJangan keluar: 出かけない[ほうがいい]',
        "Don't push it: しない[ほうがいい]\nDon't go out: 出かけない[ほうがいい]",
    ),
    (45, 'deshou-kamo'): (
        'Buat menebak yang akan terjadi',
        'To guess what will happen',
        'Mungkin besar: 晴れる[でしょう]\nBisa jadi: 降る[かもしれません]',
        'Probably: 晴れる[でしょう]\nMight: 降る[かもしれません]',
    ),
    (46, 'ba'): (
        'Buat bilang "kalau begini, maka …"',
        'To say "if you do this, then …"',
        'Kalau jalan: 歩く → 歩けば\nKalau tidak buru-buru: 急がない → 急がなければ',
        'If you walk: 歩く → 歩けば\nIf you don’t hurry: 急がない → 急がなければ',
    ),
    (46, 'ba-ii'): (
        'Buat tanya sebaiknya bagaimana',
        'To ask what you should do',
        'Cara pergi: どう[行けば]よいですか\nBeli di mana: どこで[買えば]よいですか',
        'How to get there: どう[行けば]よいですか\nWhere to buy: どこで[買えば]よいですか',
    ),
    (47, 'nara'): (
        'Buat bilang "kalau soal itu, …"',
        'To say "if it\'s about that, …"',
        'Soal oleh-oleh: おみやげ[なら]、\nSoal taman: ていえん[なら]、',
        'For gifts: おみやげ[なら]、\nFor gardens: ていえん[なら]、',
    ),
    (47, 'youni'): (
        'Buat bilang tujuan "supaya …"',
        'To say "so that …"',
        'Supaya bisa baca: 読める[ように]\nSupaya tidak lupa: 忘れない[ように]',
        'So I can read: 読める[ように]\nSo I don’t forget: 忘れない[ように]',
    ),
    (48, 'youni-narimashita'): (
        'Cerita kemampuan yang sudah bisa',
        'Say you can do something now',
        'Bisa baca: 読める → 読めるようになりました',
        'Can read now: 読める → 読めるようになりました',
    ),
    (48, 'tameni-noni'): (
        'Bilang "demi …" & "berguna untuk"',
        'Say "for …" and "useful for …"',
        'Demi perjalanan: 旅行[のために]\nPraktis untuk belajar: 習う[のに]便利',
        'For a trip: 旅行[のために]\nHandy for learning: 習う[のに]便利',
    ),
    (49, 'sou-mitame'): (
        'Buat bilang "kelihatannya …"',
        'To say "it looks …"',
        'Manis: 甘い → 甘そうです\nKhusus: いい jadi よさそうです',
        'Sweet: 甘い → 甘そうです\nSpecial: いい becomes よさそうです',
    ),
    (49, 'sugimasu'): (
        'Buat bilang "terlalu …"',
        'To say "too …"',
        'Terlalu mahal: 高い → 高すぎます\nKebanyakan makan: 食べます → 食べすぎます',
        'Too pricey: 高い → 高すぎます\nOvereat: 食べます → 食べすぎます',
    ),
    (50, 'yasui-nikui'): (
        'Bilang mudah atau sulit dilakukan',
        'Say something is easy or hard',
        'Mudah dibawa: 持ちます → 持ちやすい\nSulit dibawa: 持ちます → 持ちにくい',
        'Easy to carry: 持ちます → 持ちやすい\nHard to carry: 持ちます → 持ちにくい',
    ),
    (50, 'sou-denbun'): (
        'Buat bilang "katanya …"',
        'To say "I heard …"',
        'Ada festival: ある → あるそうです\nTopan datang: 来る → 来るそうです',
        "There's a festival: ある → あるそうです\nA typhoon's coming: 来る → 来るそうです",
    ),
    (51, 'rashii'): (
        'Sampaikan kabar yang didengar',
        'Pass on something you heard',
        'Katanya tutup: 閉店[らしいです]\nSantai: できる[らしいよ]',
        'Seems closed: 閉店[らしいです]\nCasual: できる[らしいよ]',
    ),
    (51, 'you-mitai'): (
        'Bilang "sepertinya" dari tampilan',
        'Say "it seems" from what you see',
        'Santai: 強い[みたいです]\nLebih resmi: 降った[ようです]',
        'Casual: 強い[みたいです]\nMore formal: 降った[ようです]',
    ),
    (52, 'ukemi'): (
        'Bilang dikenai perbuatan orang',
        'Say something was done to you',
        'Dipuji: 褒めます → 褒められました\nOleh guru: 先生[に]',
        'Praised: 褒めます → 褒められました\nBy the teacher: 先生[に]',
    ),
    (52, 'ukemi-meiwaku'): (
        'Cerita kejadian yang merepotkan',
        'Tell what troubled you',
        'Kehujanan: 雨に[降られました]\nKaki terinjak: あしを[ふまれました]',
        'Caught in rain: 雨に[降られました]\nFoot stepped on: あしを[ふまれました]',
    ),
    (53, 'ukemi-de'): (
        'Bilang tempat dibuat atau diadakan',
        'Say where something is made/held',
        'Dibuat di Okayama: 岡山で[作られています]\nDiadakan: イベントが[開かれています]',
        'Made in Okayama: 岡山で[作られています]\nHeld: イベントが[開かれています]',
    ),
    (53, 'shieki'): (
        'Bilang menyuruh orang melakukan …',
        'Say you make someone do something',
        'Mengangkut: 運びます → 運ばせます\nMembersihkan: そうじします → そうじさせます',
        'Carry: 運びます → 運ばせます\nClean: そうじします → そうじさせます',
    ),
    (54, 'shieki-kyoka'): (
        'Buat bilang mengizinkan orang lain',
        'To say you let someone do something',
        'Biar istirahat: 休みます → 休ませます\nBiar memilih: 選びます → 選ばせます',
        'Let rest: 休みます → 休ませます\nLet choose: 選びます → 選ばせます',
    ),
    (54, 'sasete-kudasai'): (
        'Buat minta izin dengan sopan',
        'To ask politely to be allowed',
        'Izinkan pulang: 帰らせて[ください]\nLebih sopan: 帰らせて[いただけませんか]',
        'Let me go home: 帰らせて[ください]\nMore polite: 帰らせて[いただけませんか]',
    ),
    (55, 'ka-dou-ka'): (
        'Sisipkan pertanyaan dalam kalimat',
        'Tuck a question in a sentence',
        'Jam berapa: 何時に出る[か]、\nBuka atau tidak: 開いている[かどうか]',
        'What time: 何時に出る[か]、\nOpen or not: 開いている[かどうか]',
    ),
    (55, 'no-wa-ga'): (
        'Jadikan kegiatan sebagai benda',
        'Turn an activity into a noun',
        'Suka melihat: 見る[のが]すきです\nMelihat itu seru: 見る[のは]楽しいです',
        'Like watching: 見る[のが]すきです\nWatching is fun: 見る[のは]楽しいです',
    ),
    (56, 'node'): (
        'Buat kasih alasan dengan halus',
        'To give a reason softly',
        'Kata benda: 雨 → 雨なので\nKata kerja: あります → ありますので',
        'Noun: 雨 → 雨なので\nVerb: あります → ありますので',
    ),
    (56, 'sonkeigo-tokushu'): (
        'Hormati orang yang dibicarakan',
        'Show respect to who you mention',
        'Datang: 来ます → いらっしゃいます\nMinum: 飲みます → めしあがります',
        'Come: 来ます → いらっしゃいます\nDrink: 飲みます → めしあがります',
    ),
    (57, 'o-kudasai'): (
        'Buat mempersilakan dengan sopan',
        'To invite someone politely',
        'Duduk: 座ります → お座りください\nTunggu: 待ちます → お待ちください',
        'Sit: 座ります → お座りください\nWait: 待ちます → お待ちください',
    ),
    (57, 'o-ni-narimasu'): (
        'Buat menghormati kegiatan orang lain',
        "To speak respectfully of someone's actions",
        'Pulang: 帰ります → お帰りになります\nMembaca: 読みます → お読みになります',
        'Go home: 帰ります → お帰りになります\nRead: 読みます → お読みになります',
    ),
    (58, 'kenjougo-tokushu'): (
        'Merendah saat bicara soal diri',
        'Speak humbly about yourself',
        'Datang: 来ました → 参りました\nAda di: います → おります\nMelakukan: します → いたします',
        'Came: 来ました → 参りました\nAm at: います → おります\nDo: します → いたします',
    ),
    (58, 'o-shimasu'): (
        'Buat menawarkan bantuan dengan sopan',
        'To offer help politely',
        'Membawakan: 持ちます → お持ちします\nMemandu: 案内します → ご案内します',
        'Carry: 持ちます → お持ちします\nGuide: 案内します → ご案内します',
    ),
    (59, 'te-itadakemasenka'): (
        'Minta tolong dengan sangat sopan',
        'Ask a favor very politely',
        'Memberi tahu: おしえて[いただけませんか]\nMengirim: 送って[いただけませんか]',
        'Tell me: おしえて[いただけませんか]\nSend: 送って[いただけませんか]',
    ),
    (59, 'tokoro'): (
        'Buat bilang tepat di momen mana',
        'To say exactly where you are in an action',
        'Baru akan: 乗る[ところです]\nSedang: 乗っている[ところです]\nBaru saja: 着いた[ところです]',
        'About to: 乗る[ところです]\nIn the middle: 乗っている[ところです]\nJust did: 着いた[ところです]',
    ),
    (60, 'ta-bakari'): (
        'Buat bilang baru saja terjadi',
        'To say something just happened',
        'Baru datang: 来た → 来たばかりです\nBaru mulai: 始まった → 始まったばかりです',
        'Just came: 来た → 来たばかりです\nJust began: 始まった → 始まったばかりです',
    ),
    (60, 'aida-ni'): (
        'Buat bilang "selama …, sempat …"',
        'To say "while …, I got to …"',
        'Selama menunggu: 待っている[間に]\nSelama berkemas: にづくりしている[間に]',
        'While waiting: 待っている[間に]\nWhile packing: にづくりしている[間に]',
    ),
    (61, 'koto-ni-suru'): (
        'Buat bilang keputusanmu sendiri',
        'To say what you decided',
        'Tinggal: 住む → 住むことにしました\nMenyewa: 借りる → 借りることにしました',
        'Live: 住む → 住むことにしました\nRent: 借りる → 借りることにしました',
    ),
    (61, 'koto-ni-naru'): (
        'Bilang hal yang diputuskan untukmu',
        'Say what was decided for you',
        'Pindah: ひっこす[ことになりました]\nKontrak: けいやくする[ことになりました]',
        'Move: ひっこす[ことになりました]\nSign: けいやくする[ことになりました]',
    ),
    (62, 'yotei-da'): (
        'Buat bilang jadwal atau rencanamu',
        'To say what is scheduled',
        'Masak sendiri: じすいする[予定です]\nPindah: ひっこす[予定です]',
        'Cook for myself: じすいする[予定です]\nMove: ひっこす[予定です]',
    ),
    (62, 'youni-shiteiru'): (
        'Bilang kebiasaan yang diusahakan',
        'Say a habit you try to keep',
        'Buang sampah: 出す[ようにしています]\nTaati aturan: 守る[ようにしています]',
        'Take out trash: 出す[ようにしています]\nFollow rules: 守る[ようにしています]',
    ),
    (63, 'youni-shitekudasai'): (
        'Buat minta orang membiasakan sesuatu',
        'To ask someone to make a habit of it',
        'Memilah: 分別する[ようにしてください]\nMenutup: 閉める[ようにしてください]',
        'Sort it: 分別する[ようにしてください]\nClose it: 閉める[ようにしてください]',
    ),
    (63, 'made-ni'): (
        'Buat bilang batas waktu',
        'To give a deadline',
        'Paling lambat Senin pagi: 月曜日の朝[までに]\nSebelum malam: 夜[までに]',
        'By Monday morning: 月曜日の朝[までに]\nBy night: 夜[までに]',
    ),
    (64, 'te-hoshii'): (
        'Bilang yang kamu mau orang lakukan',
        'Say what you want someone to do',
        'Mau dipinjami: 貸して → 貸してほしいです\nMau tidak ditelepon: しないで[ほしいです]',
        'Want them to lend: 貸して → 貸してほしいです\nWant them not to call: しないで[ほしいです]',
    ),
    (64, 'te-kurenai'): (
        'Buat minta tolong santai ke teman',
        'To ask a friend for a favor casually',
        'Bantu: 手伝って → 手伝ってくれない\nPinjamin: 貸して → 貸してもらえない',
        'Help: 手伝って → 手伝ってくれない\nLend: 貸して → 貸してもらえない',
    ),
    (65, 'youni-iwareta'): (
        'Sampaikan permintaan orang padamu',
        'Pass on what someone asked you',
        'Diminta menaati: 守る[ように言われました]\nDiminta menyampaikan: 伝える[ように言われました]',
        'Told to follow: 守る[ように言われました]\nTold to pass on: 伝える[ように言われました]',
    ),
    (65, 'hazu-da'): (
        'Buat bilang "seharusnya begitu"',
        'To say "it should be so"',
        'Seharusnya sampai: 届く[はずです]\nSeharusnya ada: ある[はずです]',
        'Should arrive: 届く[はずです]\nShould be there: ある[はずです]',
    ),
    (66, 'hazu-ga-nai'): (
        'Buat bilang "tidak mungkin"',
        'To say "there\'s no way"',
        'Terlambat: 遅れる[はずがありません]\nSalah: 違う[はずがありません]',
        'Be late: 遅れる[はずがありません]\nBe wrong: 違う[はずがありません]',
    ),
    (66, 'shika-nai'): (
        'Bilang "cuma …" dengan nada kurang',
        'Say "only …" when it feels few',
        'Cuma satu: 一つ[しか]ありません\nしか selalu ditutup bentuk tidak',
        'Only one: 一つ[しか]ありません\nしか always takes a negative ending',
    ),
    (67, 'ku-suru'): (
        'Bilang membuat sesuatu jadi …',
        'Say you make something …',
        'Kata sifat い: あたたかい → あたたかくします\nKata sifat な: しずか → しずかにします',
        'い-adjective: あたたかい → あたたかくします\nな-adjective: しずか → しずかにします',
    ),
    (67, 'mama'): (
        'Bilang sesuatu dibiarkan begitu',
        'Say something is left as is',
        'Tetap terbuka: あけた → あけたまま\nLampu tetap menyala: つけた → つけたまま',
        'Left open: あけた → あけたまま\nLight left on: つけた → つけたまま',
    ),
    (68, 'aida'): (
        'Buat bilang "sepanjang waktu itu"',
        'To say "the whole time"',
        'Sepanjang malam: 夜[の間]ずっと\nSepanjang musim dingin: 冬[の間]ずっと',
        'All night: 夜[の間]ずっと\nAll winter: 冬[の間]ずっと',
    ),
    (68, 'koto-ga-aru'): (
        'Buat bilang "kadang-kadang"',
        'To say "sometimes"',
        'Kadang demam: 熱が出る[ことがあります]\nKadang tidak sarapan: 食べない[ことがあります]',
        'Sometimes a fever: 熱が出る[ことがあります]\nSometimes skip it: 食べない[ことがあります]',
    ),
    (69, 'ga-suru'): (
        'Bilang yang dirasakan atau dicium',
        'Say what you feel or smell',
        'Rasa di badan: [がします]\nBau: におい[がします]',
        'Body feeling: [がします]\nSmell: におい[がします]',
    ),
    (69, 'naide'): (
        'Buat bilang "tanpa melakukan …"',
        'To say "without doing …"',
        'Tanpa sarapan: たべない → たべないで\nTanpa membawa: もたない → もたないで',
        'Without eating: たべない → たべないで\nWithout bringing: もたない → もたないで',
    ),
    (70, 'mieru'): (
        'Buat bilang apa yang terlihat',
        'To say what you can see',
        'Laut terlihat: 海[が見えます]\nKota terlihat: 町[が見えます]',
        'You can see the sea: 海[が見えます]\nYou can see the town: 町[が見えます]',
    ),
    (70, 'dake-de'): (
        'Bilang "baru begitu saja sudah …"',
        'Say "just doing that already …"',
        'Melihat saja: 見る[だけで]\nMendaki saja: 登る[だけで]',
        'Just looking: 見る[だけで]\nJust climbing: 登る[だけで]',
    ),
    (71, 'sa'): (
        'Buat mengubah sifat jadi kata benda',
        'To turn a quality into a noun',
        'Tinggi: たかい → たかさ\nLuas: ひろい → ひろさ',
        'Tall: たかい → たかさ\nWide: ひろい → ひろさ',
    ),
    (71, 'hajimeru'): (
        'Bilang mulai atau terus lakukan',
        'Say something starts or goes on',
        'Mulai turun: ふります → ふりはじめます\nTerus turun: ふります → ふりつづけます',
        'Start falling: ふります → ふりはじめます\nKeep falling: ふります → ふりつづけます',
    ),
    (72, 'dasu'): (
        'Buat bilang sesuatu tiba-tiba mulai',
        'To say something suddenly starts',
        'Hujan turun: ふります → ふりだします\nMenangis: なきます → なきだします',
        'Rain starts: ふります → ふりだします\nStart crying: なきます → なきだします',
    ),
    (72, 'te-kuru'): (
        'Bilang perubahan yang makin terasa',
        'Say a change is setting in',
        'Makin dingin: 寒くなって[きました]\nJadi gelap: くらくなって[きました]',
        'Getting cold: 寒くなって[きました]\nGetting dark: くらくなって[きました]',
    ),
    (73, 'to-iwarete-iru'): (
        'Buat bilang apa kata orang banyak',
        'To say what people generally say',
        'Kota pelabuhan: 港の町だ[と言われています]\nCantik: きれいだ[と言われています]',
        'A port town: 港の町だ[と言われています]\nPretty: きれいだ[と言われています]',
    ),
    (73, 'to-iu-koto'): (
        'Sampaikan info yang kamu terima',
        'Pass on info you received',
        'Ada rapat: ある[ということです]\nGratis: むりょうだ[ということです]',
        "There's a meeting: ある[ということです]\nFree: むりょうだ[ということです]",
    ),
    (74, 'igai'): (
        'Buat bilang "selain …"',
        'To say "except …"',
        'Selain warga: じゅうみん[いがい]\nSelain hari Minggu: 日曜日[いがい]',
        'Except residents: じゅうみん[いがい]\nExcept Sundays: 日曜日[いがい]',
    ),
    (74, 'te-yokatta'): (
        'Buat bilang "untung tadi …"',
        'To say "good thing I …"',
        'Sempat: 間に合って[よかったです]\nNaik taksi: 乗って[よかったです]',
        'Made it: 間に合って[よかったです]\nTook a taxi: 乗って[よかったです]',
    ),
    (75, 'okage-sei'): (
        'Bilang "berkat …" / "gara-gara …"',
        'Say "thanks to" or "because of"',
        'Berkat petugas: えきいん[のおかげで]\nGara-gara kecelakaan: 事故[のせいで]',
        'Thanks to the staff: えきいん[のおかげで]\nBecause of the accident: 事故[のせいで]',
    ),
    (75, 'te-de-riyuu'): (
        'Buat bilang sebab dengan singkat',
        'To give a cause briefly',
        'Karena kecelakaan: 事故[で]\nKarena berlari: 走って',
        'From the accident: 事故[で]\nFrom running: 走って',
    ),
    (76, 'baai-wa'): (
        'Buat bilang "kalau terjadi …"',
        'To say "in case of …"',
        'Kalau gempa: じしん[の場合は]\nKalau kebakaran: 火事[の場合は]',
        'In an earthquake: じしん[の場合は]\nIn a fire: 火事[の場合は]',
    ),
    (76, 'hitsuyou-ga-aru'): (
        'Buat bilang sesuatu perlu dilakukan',
        'To say something needs doing',
        'Siapkan air: じゅんびする[必要があります]\nCek tempat: かくにんする[必要があります]',
        'Prepare water: じゅんびする[必要があります]\nCheck the spot: かくにんする[必要があります]',
    ),
    (77, 'meireikei'): (
        'Buat perintah tegas saat darurat',
        'To give sharp orders in an emergency',
        'Lari: 逃げる → 逃げろ\nBerhenti: 止まる → 止まれ',
        'Run: 逃げる → 逃げろ\nStop: 止まる → 止まれ',
    ),
    (77, 'saserareru'): (
        'Bilang kamu disuruh melakukan …',
        'Say you were made to do it',
        'Disuruh mencabut rumput: くさとりを[させられました]\nDisuruh bersih-bersih: そうじを[させられました]',
        'Made to weed: くさとりを[させられました]\nMade to clean: そうじを[させられました]',
    ),
    (78, 'naosu'): (
        'Buat bilang mengulang supaya benar',
        'To say you redo something',
        'Memilah ulang: わけます → わけなおします\nMenulis ulang: かきます → かきなおします',
        'Re-sort: わけます → わけなおします\nRewrite: かきます → かきなおします',
    ),
    (78, 'nitsuite-niyoruto'): (
        'Bilang "tentang …" & "menurut …"',
        'Say "about …" and "according to"',
        'Tentang cara memilah: 分け方[について]\nMenurut prakiraan: 天気予報[によると]',
        'About sorting: 分け方[について]\nAccording to the forecast: 天気予報[によると]',
    ),
    (79, 'you-to-suru'): (
        'Buat bilang sudah mencoba, tapi …',
        'To say you tried to, but …',
        'Mencoba tidur: 寝よう[としました]\nMencoba nyanyi: 歌おう[としました]',
        'Tried to sleep: 寝よう[としました]\nTried to sing: 歌おう[としました]',
    ),
    (79, 'to-shitara'): (
        'Buat berandai-andai',
        'To imagine "if …"',
        'Seandainya pergi: 行く[としたら]\nSeandainya nonton: 見る[としたら]',
        'If I went: 行く[としたら]\nIf I watched: 見る[としたら]',
    ),
    (80, 'koto-ni-shiteiru'): (
        'Buat bilang aturan pribadimu',
        'To say a rule you keep for yourself',
        'Jalan kaki: 歩く[ことにしています]\nTidak minum kopi: 飲まない[ことにしています]',
        'Walk: 歩く[ことにしています]\nNo coffee: 飲まない[ことにしています]',
    ),
    (80, 'mitaina-rashii'): (
        'Buat bilang "mirip …" dan "khas …"',
        'To say "like …" and "typical of …"',
        'Mirip Eropa: ヨーロッパ[みたいな]建物\nKhas Kobe: 神戸[らしい]景色',
        'Like Europe: ヨーロッパ[みたいな]建物\nVery Kobe: 神戸[らしい]景色',
    ),
    (81, 'ni-mieru'): (
        'Buat bilang "kelihatan seperti …"',
        'To say "looks like …"',
        'Kelihatan guru: 先生[に見えます]\nKelihatan baru: 新しい → 新しく見えます',
        'Looks like a teacher: 先生[に見えます]\nLooks new: 新しい → 新しく見えます',
    ),
    (81, 'garu-tagaru'): (
        'Bilang perasaan/keinginan orang',
        "Describe others' feelings/wishes",
        'Ingin pergi: 行きたい → 行きたがっています\nKedinginan: 寒い → 寒がっています',
        'Wants to go: 行きたい → 行きたがっています\nFeels cold: 寒い → 寒がっています',
    ),
    (82, 'uchi-ni'): (
        'Buat bilang "selagi masih …"',
        'To say "while it\'s still …"',
        'Selagi panas: 熱い[うちに]\nSebelum dingin: 冷めない[うちに]',
        'While hot: 熱い[うちに]\nBefore it cools: 冷めない[うちに]',
    ),
    (82, 'kawari-ni'): (
        'Buat bilang "sebagai ganti …"',
        'To say "instead of …"',
        'Ganti daging: 肉[のかわりに]\nGantikan teman: 友だち[のかわりに]',
        'Instead of meat: 肉[のかわりに]\nIn place of a friend: 友だち[のかわりに]',
    ),
    (83, 'ta-ato-de'): (
        'Buat bilang "sesudah …"',
        'To say "after …"',
        'Sesudah memotong: 切った[後で]\nSesudah makan: 食べた[後で]',
        'After cutting: 切った[後で]\nAfter eating: 食べた[後で]',
    ),
    (83, 'ba-yokatta'): (
        'Menyesal "seharusnya tadi …"',
        'Say "I should have …"',
        'Belajar: 勉強する → 勉強すればよかった\nDatang: 来る → 来ればよかった',
        'Study: 勉強する → 勉強すればよかった\nCome: 来る → 来ればよかった',
    ),
    (84, 'to-ii'): (
        'Buat bilang harapan "semoga …"',
        'To say "I hope …"',
        'Bisa ketemu: 会える[といいですね]\nCerah: 晴れる[といいですね]',
        'Meet again: 会える[といいですね]\nSunny: 晴れる[といいですね]',
    ),
    (84, 'noni-padahal'): (
        'Buat bilang "padahal …"',
        'To say "even though …"',
        'Padahal sudah janji: やくそくした[のに]\nPadahal sudah terbiasa: なれた[のに]',
        'Even though we promised: やくそくした[のに]\nEven though I got used to it: なれた[のに]',
    ),
}

_JP = '[\u3040-\u30ff\u4e00-\u9fff〜ー・、]'


from n3.kartu_osaka import KARTU_OSAKA  # noqa: E402
from n3.kartu_kyoto import KARTU_KYOTO  # noqa: E402
from n3.kartu_nagoya import KARTU_NAGOYA  # noqa: E402
from n2.kartu_shizuoka import KARTU_SHIZUOKA  # noqa: E402
from n2.kartu_yokohama import KARTU_YOKOHAMA  # noqa: E402
from n2.kartu_tokyo import KARTU_TOKYO  # noqa: E402
from n2.kartu_sendai import KARTU_SENDAI  # noqa: E402

KARTU.update(KARTU_OSAKA)
KARTU.update(KARTU_KYOTO)
KARTU.update(KARTU_NAGOYA)
KARTU.update(KARTU_SHIZUOKA)
KARTU.update(KARTU_YOKOHAMA)
KARTU.update(KARTU_TOKYO)
KARTU.update(KARTU_SENDAI)


def _check(where, rules):
    import re
    for line in rules.split('\n'):
        label, _, value = line.partition(':')
        value = value.strip()
        if re.search('[A-Za-z]', value) and '→' not in value:
            continue
        size = len(re.findall(_JP, value))
        limit = 14 if '→' in value else 15
        assert size <= limit, f'{where}: baris aturan terlalu panjang untuk layar 360 px ({size} huruf): {line}'
        assert not re.search(r'(^|[^A-Za-z])(N|V|いA|なA)([^A-Za-z]|$)', value), f'{where}: pakai kata contoh, bukan singkatan: {line}'


def apply_paw(paw):
    """Isi semua kartu pola satu Paw dari KARTU, sesudah Paw selesai disusun (juga Paw hasil pecahan)."""
    number = int(paw['id'][4:])

    def walk(node):
        if isinstance(node, list):
            return [walk(item) for item in node]
        if isinstance(node, dict):
            if 'pattern' in node and 'examples' in node and 'title' in node:
                return apply(number, node)
            return {key: walk(value) for key, value in node.items()}
        return node

    return walk(paw)


def apply(number, entry):
    """Ganti isi kartu pola dengan kegunaan dan baris aturan dari KARTU, kalau ada."""
    from n5.split_n5_24 import NEW_TO_OLD
    old_num = NEW_TO_OLD.get(number, number)
    card = KARTU.get((old_num, entry['pattern'])) or KARTU.get((number, entry['pattern']))
    if not card:
        return entry
    use_id, use_en, rules_id, rules_en = card
    _check(f'paw-{number:02d}/{entry["pattern"]}', rules_id)
    examples = {example['jp'].rstrip('。') for example in entry.get('examples', [])}
    for line in rules_id.split('\n'):
        for part in line.partition(':')[2].replace('[', '').replace(']', '').split('→'):
            assert part.strip() not in examples, (
                f'paw-{number:02d}/{entry["pattern"]}: baris aturan sama dengan kalimat contoh: {line}')
    _check(f'paw-{number:02d}/{entry["pattern"]} (en)', rules_en)
    return {**entry, 'use': {'id': use_id, 'en': use_en}, 'body': {'id': rules_id, 'en': rules_en}}
