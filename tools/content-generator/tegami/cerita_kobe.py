"""Naskah 8 cerita bergambar Kobe (unit kedua tiap tahap), data untuk langkah B14.

Hanya data: B14 memasangnya lewat tools/content-generator/kota4/stories4.py dengan story(), panel(), line(), dan ask()
dari core.py, sama seperti cerita_okayama.py dan kota2/stories2.py. Tampilan bacanya di
docs/Naskah_Cerita_Kobe_atum.md. Periksa dengan:

    python3 tools/content-generator/tegami/check_cerita.py

Alur: kucingmu pindah dan tinggal sendiri di apartemen dekat pelabuhan Kobe. Tetangga sebelahnya seorang nenek
(となりのおばあさん di kalimat Jepang; ia tidak bicara karena bukan kucing cerita, jadi hanya hadir lewat narasi dan
kalimat kucing). Atum, Miko, Ace, dan Mochi bergantian datang menengok naik shinkansen.

Bentuk tiap cerita sama dengan cerita_okayama.py:
    unit, title, title_en
    panels: scene, caption, caption_en, cats {kucing: suasana hati}, outfits {kucing: pakaian}, lines [(kucing, jp)]
    questions: prompt, prompt_en, answer (id, en), wrong [(id, en), ...]
Baris `jp` harus persis kalimat pelajaran sampai unit cerita itu, supaya said() menemukannya dan rekamannya ada.
"""

STORIES = [
    {
        'unit': 'k4-u2',
        'title': 'Aturan sampah',
        'title_en': 'The trash rules',
        'panels': [
            {
                'scene': 'rumah',
                'caption': 'Seminggu setelah pindahan. Atum datang menginap dan membantu beres-beres.',
                'caption_en': 'A week after the move. Atum comes to stay and help you tidy up.',
                'cats': {'atum': 'cheer', 'me': 'happy'},
                'outfits': {'atum': 'koper'},
                'lines': [('atum', 'もえるごみはいつですか。'), ('me', 'もえるごみは月曜日と木曜日です。')],
            },
            {
                'scene': 'rumah',
                'caption': 'Atum mencampur botol dan kaleng di satu kantong. Kucingmu buru-buru menghentikannya.',
                'caption_en': 'Atum tosses bottles and cans into one bag. Your cat quickly steps in.',
                'cats': {'me': 'idle', 'atum': 'sad'},
                'outfits': {},
                'lines': [('me', 'びんとかんはわけてください。'), ('me', 'しげんごみは水曜日です。')],
            },
            {
                'scene': 'rumah',
                'caption': 'Malam hari, Atum ingin cepat membuang sampah.',
                'caption_en': 'At night, Atum wants to take the trash out right away.',
                'cats': {'atum': 'idle', 'me': 'idle'},
                'outfits': {},
                'lines': [('atum', 'よる、ごみを出してもいいですか。'), ('me', 'いいえ、朝出すことになっています。')],
            },
            {
                'scene': 'rumah',
                'caption': 'Atum bernyanyi keras-keras. Kucingmu menunjuk dinding kamar nenek sebelah.',
                'caption_en': "Atum sings loudly. Your cat points at the wall of the grandma next door.",
                'cats': {'atum': 'cheer', 'me': 'sad'},
                'outfits': {},
                'lines': [('me', 'よるはおとにちゅういしてください。'), ('me', 'きんじょのめいわくにならないようにしています。')],
            },
            {
                'scene': 'jalan',
                'caption': 'Pagi-pagi, mereka membawa kantong sampah ke tempat buang di ujung jalan.',
                'caption_en': 'Early in the morning, they carry the trash bags to the drop-off at the end of the street.',
                'cats': {'me': 'happy', 'atum': 'sleep'},
                'outfits': {},
                'lines': [('me', 'ごみは朝八時までに出すことになっています。'), ('atum', 'この町のごみのルールはむずかしいです。')],
            },
            {
                'scene': 'rumah',
                'caption': 'Nenek sebelah mengantar papan edaran warga. Kucingmu menjelaskan ke Atum apa yang harus dilakukan.',
                'caption_en': 'The grandma next door drops off the neighborhood notice board. Your cat explains to Atum what to do.',
                'cats': {'me': 'idle', 'atum': 'idle'},
                'outfits': {},
                'lines': [('me', 'かいらんばんを読むようにしています。'),
                          ('me', 'かいらんばんは、読んだらとなりのいえに持って行くことになっています。')],
            },
        ],
        'questions': [
            {'prompt': 'Kapan sampah bakar dibuang?', 'prompt_en': 'When does burnable trash go out?',
             'answer': ('Senin dan Kamis', 'Monday and Thursday'),
             'wrong': [('Hari Rabu', 'Wednesday'), ('Setiap malam', 'Every night')]},
            {'prompt': 'Sampah dikeluarkan kapan?', 'prompt_en': 'When is trash put out?',
             'answer': ('Pagi, sebelum jam delapan', 'In the morning, before eight'),
             'wrong': [('Malam hari', 'At night'), ('Kapan saja', 'Any time')]},
            {'prompt': 'Setelah dibaca, papan edaran dibawa ke mana?', 'prompt_en': 'Where does the notice board go after reading it?',
             'answer': ('Ke rumah sebelah', 'To the house next door'),
             'wrong': [('Ke kantor kecamatan', 'To the ward office'), ('Ke tempat sampah', 'To the trash')]},
        ],
    },
    {
        'unit': 'k4-u4',
        'title': 'Paket Miko',
        'title_en': "Miko's package",
        'panels': [
            {
                'scene': 'rumah',
                'caption': 'Miko datang menengok. Kemarin ia mengirim sekotak oleh-oleh lewat pos supaya tidak repot membawanya.',
                'caption_en': 'Miko comes to visit. Yesterday Miko mailed a box of gifts to travel light.',
                'cats': {'miko': 'happy', 'me': 'happy'},
                'outfits': {'miko': 'koper'},
                'lines': [('miko', 'きのうおくったから、きょうとどくはずです。'), ('me', 'にもつがまだとどきません。')],
            },
            {
                'scene': 'rumah',
                'caption': 'Sore tiba, kotaknya tetap belum datang.',
                'caption_en': 'Evening comes, and the box still has not arrived.',
                'cats': {'me': 'idle', 'miko': 'idle'},
                'outfits': {},
                'lines': [('me', 'ふつうはすぐとどきます。'), ('miko', 'たしか、きのうおくったはずです。')],
            },
            {
                'scene': 'rumah',
                'caption': 'Kucingmu curiga ada yang salah, tapi Miko yakin sekali.',
                'caption_en': 'Your cat suspects something went wrong, but Miko is very sure.',
                'cats': {'me': 'sad', 'miko': 'cheer'},
                'outfits': {},
                'lines': [('me', 'じゅうしょをまちがえたかもしれません。'), ('miko', 'じゅうしょをまちがえるはずがありません。')],
            },
            {
                'scene': 'rumah',
                'caption': 'Paginya nenek sebelah mengetuk pintu. Kertas pemberitahuan kiriman tertempel di pintunya, karena Miko menulis nomor kamar yang salah.',
                'caption_en': "The next morning, the grandma next door knocks. A delivery notice was stuck on her door, because Miko wrote the wrong room number.",
                'cats': {'me': 'happy', 'miko': 'sad'},
                'outfits': {},
                'lines': [('me', 'どうりで、とどかないわけです。'), ('miko', 'じゅうしょをまちがえたから、とどかなかったわけです。')],
            },
            {
                'scene': 'jalan',
                'caption': 'Mereka berangkat ke kantor pos membawa kertas itu.',
                'caption_en': 'They head to the post office with the notice.',
                'cats': {'me': 'idle', 'miko': 'idle'},
                'outfits': {},
                'lines': [('me', 'ふざいひょうを持って、ゆうびんきょくに行きます。'), ('miko', 'ゆうびんきょくは九時に開くはずです。')],
            },
            {
                'scene': 'toko',
                'caption': 'Kotak oleh-oleh akhirnya di tangan. Sebagian isinya untuk nenek sebelah.',
                'caption_en': 'The gift box is finally in their paws. Some of it is for the grandma next door.',
                'cats': {'me': 'cheer', 'miko': 'happy'},
                'outfits': {},
                'lines': [('me', 'おばあさんにおれいを言いたいです。')],
            },
        ],
        'questions': [
            {'prompt': 'Kenapa kotak Miko tidak sampai?', 'prompt_en': "Why didn't Miko's box arrive?",
             'answer': ('Nomor kamarnya salah', 'The room number was wrong'),
             'wrong': [('Kantor pos tutup', 'The post office was closed'),
                       ('Miko lupa mengirimnya', 'Miko forgot to send it')]},
            {'prompt': 'Siapa yang membawa kertas pemberitahuan?', 'prompt_en': 'Who brought the delivery notice?',
             'answer': ('Nenek sebelah', 'The grandma next door'),
             'wrong': [('Miko', 'Miko'), ('Petugas pos', 'The mail carrier')]},
            {'prompt': 'Menurut Miko, kantor pos buka jam berapa?', 'prompt_en': 'What time does Miko think the post office opens?',
             'answer': ('Jam sembilan', "It's nine o'clock"),
             'wrong': [('Jam enam', "It's six o'clock"), ('Jam delapan', "It's eight o'clock")]},
        ],
    },
    {
        'unit': 'k4-u6',
        'title': 'Kucingmu masuk angin',
        'title_en': 'Your cat catches a cold',
        'panels': [
            {
                'scene': 'rumah',
                'caption': 'Ace datang menengok, tapi kucingmu masih meringkuk di futon.',
                'caption_en': 'Ace comes to visit, but your cat is still curled up in the futon.',
                'cats': {'ace': 'idle', 'me': 'sad'},
                'outfits': {'ace': 'koper'},
                'lines': [('ace', 'ぐあいはどうですか。'), ('me', 'きのうからぐあいがよくないんです。')],
            },
            {
                'scene': 'rumah',
                'caption': 'Badannya panas, dan sejak kemarin ia hampir tidak makan.',
                'caption_en': "Your cat feels hot, and has barely eaten since yesterday.",
                'cats': {'me': 'sad', 'ace': 'sad'},
                'outfits': {},
                'lines': [('me', 'ねつがあって、からだがいたいです。'), ('me', 'きのうはほとんど食べていません。')],
            },
            {
                'scene': 'klinik',
                'caption': 'Ace mengantar ke klinik dekat stasiun. Di ruang tunggu, Ace menggoda kucingmu.',
                'caption_en': 'Ace takes your cat to a clinic near the station. In the waiting room, Ace teases your cat.',
                'cats': {'ace': 'happy', 'me': 'sad'},
                'outfits': {},
                'lines': [('ace', 'きょうはちゅうしゃをしますか。'), ('me', 'ちゅうしゃはきらいです。')],
            },
            {
                'scene': 'klinik',
                'caption': 'Untungnya tidak ada suntikan. Dokter memberi resep dan satu pesan.',
                'caption_en': 'Luckily, no shot. The doctor gives a prescription and one instruction.',
                'cats': {'me': 'happy', 'ace': 'idle'},
                'outfits': {},
                'lines': [('me', 'しょほうせんをもらいました。'), ('me', 'いしゃに、寝るまえにくすりを飲むように言われました。')],
            },
            {
                'scene': 'rumah',
                'caption': 'Ace memasak bubur, sementara kucingmu kerjanya cuma tidur.',
                'caption_en': 'Ace cooks porridge, while all your cat does is sleep.',
                'cats': {'me': 'sleep', 'ace': 'idle'},
                'outfits': {'ace': 'celemek'},
                'lines': [('me', 'かぜで、きのうから寝てばかりいます。'), ('ace', 'ゆっくり休んだら、すぐなおりますよ。')],
            },
            {
                'scene': 'rumah',
                'caption': 'Beberapa hari kemudian, kucingmu sudah bisa bangun.',
                'caption_en': 'A few days later, your cat is back on their feet.',
                'cats': {'ace': 'happy', 'me': 'cheer'},
                'outfits': {},
                'lines': [('ace', 'かぜはもうなおりましたか。'), ('me', 'ちゅうしゃをしないで、くすりだけでなおりました。')],
            },
        ],
        'questions': [
            {'prompt': 'Kapan kucingmu harus minum obat?', 'prompt_en': 'When does your cat have to take the medicine?',
             'answer': ('Sebelum tidur', 'Before bed'),
             'wrong': [('Sebelum sarapan', 'Before breakfast'), ('Setelah mandi', 'After a bath')]},
            {'prompt': 'Apakah kucingmu disuntik?', 'prompt_en': 'Did your cat get a shot?',
             'answer': ('Tidak, hanya obat', 'No, just medicine'),
             'wrong': [('Ya, satu kali', 'Yes, once'), ('Ya, setiap hari', 'Yes, every day')]},
            {'prompt': 'Apa yang dilakukan Ace di rumah?', 'prompt_en': 'What does Ace do at home?',
             'answer': ('Memasak bubur', 'Cooking porridge'),
             'wrong': [('Tidur terus', 'Sleeping all day'), ('Pergi ke klinik sendiri', 'Going to the clinic alone')]},
        ],
    },
    {
        'unit': 'k4-u8',
        'title': 'Hujan tiba-tiba',
        'title_en': 'Sudden rain',
        'panels': [
            {
                'scene': 'jalan',
                'caption': 'Mochi datang dan mereka jalan-jalan di dekat pelabuhan. Langit masih cerah.',
                'caption_en': 'Mochi comes over, and they take a walk near the port. The sky is still clear.',
                'cats': {'mochi': 'cheer', 'me': 'happy'},
                'outfits': {'mochi': 'koper'},
                'lines': [('mochi', 'きょうは空がとてもきれいです。')],
            },
            {
                'scene': 'jalan',
                'caption': 'Tidak lama kemudian, awan hitam datang dari laut.',
                'caption_en': 'Before long, dark clouds roll in from the sea.',
                'cats': {'me': 'idle', 'mochi': 'idle'},
                'outfits': {},
                'lines': [('me', '空がだんだん暗くなってきました。'), ('mochi', 'あらしが来るので、早く帰りましょう。')],
            },
            {
                'scene': 'jalan',
                'caption': 'Terlambat. Hujan turun dan petir menggelegar.',
                'caption_en': 'Too late. The rain pours and thunder booms.',
                'cats': {'me': 'sad', 'mochi': 'sad'},
                'outfits': {},
                'lines': [('me', '急に雨がふりだしました。'), ('mochi', 'かみなりの音が大きいです。')],
            },
            {
                'scene': 'rumah',
                'caption': 'Basah kuyup, mereka sampai di apartemen. Mochi bersembunyi di balik selimut.',
                'caption_en': 'Soaked, they reach the apartment. Mochi hides under a blanket.',
                'cats': {'mochi': 'sad', 'me': 'happy'},
                'outfits': {},
                'lines': [('mochi', 'ねこは、かみなりがきらいです。'), ('me', 'あらしのときは、家にいましょう。')],
            },
            {
                'scene': 'rumah',
                'caption': 'Mereka minum teh sambil menunggu.',
                'caption_en': 'They drink tea while they wait.',
                'cats': {'me': 'idle', 'mochi': 'idle'},
                'outfits': {},
                'lines': [('mochi', '雨がやんだら、行きましょう。')],
            },
            {
                'scene': 'jalan',
                'caption': 'Sore itu hujan berhenti. Di atas pelabuhan muncul sesuatu.',
                'caption_en': 'That afternoon the rain stops. Something appears above the port.',
                'cats': {'mochi': 'cheer', 'me': 'cheer'},
                'outfits': {},
                'lines': [('mochi', '見て、にじが出ていますよ。'), ('me', '雨がやんで、空ににじが出ました。')],
            },
        ],
        'questions': [
            {'prompt': 'Apa yang terjadi waktu mereka jalan-jalan?', 'prompt_en': 'What happened during their walk?',
             'answer': ('Tiba-tiba hujan turun', 'Suddenly it started to rain'),
             'wrong': [('Salju turun', 'It snowed'), ('Kereta berhenti', 'The trains stopped')]},
            {'prompt': 'Siapa yang bersembunyi karena petir?', 'prompt_en': 'Who hid because of the thunder?',
             'answer': ('Mochi', 'Mochi'),
             'wrong': [('Kucingmu', 'Your cat'), ('Nenek sebelah', 'The grandma next door')]},
            {'prompt': 'Apa yang muncul setelah hujan berhenti?', 'prompt_en': 'What appeared after the rain stopped?',
             'answer': ('Pelangi', 'A rainbow'),
             'wrong': [('Topan', 'A typhoon'), ('Bulan', 'The moon')]},
        ],
    },
]
