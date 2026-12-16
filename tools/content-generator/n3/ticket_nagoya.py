"""Tes tiket Kota 6 Kyoto -> Kota 7 Nagoya (`tiket-nagoya`), bentuknya sama dengan n3/ticket_osaka.py.

20 soal tanpa bantuan dari materi Kyoto (Paw 109–132): 16 soal situasi `L04`, 2 isian `L09`, dan 2 ketik `L07`.
Tema: hari terakhir di Kyoto sebelum pindah ke Nagoya. Tag butirnya dihitung dari kalimat jawaban lewat kamus Paw, jadi
hanya kata, pola, dan kanji yang sudah diajarkan sampai Paw 132 yang boleh muncul.
"""
from n4.common import text
from n3.ticket_osaka import build_ticket

TICKET_ID = 'tiket-nagoya'
TICKET_PASS_SCORE = 0.85
LIMIT = 144

S1, S2, S3 = '1. Rumah & Aturan', '2. Kuil & Teh', '3. Musim & Sungai'
S4, S5, S6 = '4. Kerajinan & Kampus', '5. Dugaan & Perasaan', '6. Pamit dari Kyoto'

# (jenis, bagian, can-do, petunjuk, pilihan atau (sebelum, sesudah, pilihan), jawaban, pola)
SPEC = [
    ('L04', S1, ['K1'], 'Kamu baru lihat maiko setelah datang ke Kyoto. Ceritakan:',
     ['京都に来てはじめてまいこを見ました。', '京都に来る前にまいこを見ました。', '京都に来るたびにまいこを見ます。'],
     '京都に来てはじめてまいこを見ました。', ['te-hajimete']),
    ('L04', S1, ['K1'], 'Busnya tidak datang. Bilang kamu terpaksa jalan kaki:',
     ['バスが来ないから歩くしかありません。', 'バスが来ないから歩くとおりです。', 'バスが来ないから歩くおそれがあります。'],
     'バスが来ないから歩くしかありません。', ['v-shika-nai']),
    ('L04', S1, ['K1'], 'Tamu mau masuk rumah kayu. Ingatkan harus lepas sepatu dulu:',
     ['靴をぬいでからでないと、はいれません。', '靴をぬぐ前に、はいれます。', '靴をぬがなくても、はいれます。'],
     '靴をぬいでからでないと、はいれません。', ['te-kara-denai-to']),
    ('L04', S2, ['K2'], 'Pemandu bertanya rute hari ini. Bilang berpusat di Kiyomizudera:',
     ['きよみずでらをちゅうしんに歩きます。', 'きよみずでらから駅まで歩きます。', 'きよみずでらまでバスで行きます。'],
     'きよみずでらをちゅうしんに歩きます。', ['wo-chuushin-ni']),
    ('L04', S2, ['K2'], 'Temanmu tanya rasa matcha. Bilang tidak akan tahu kalau tidak diminum:',
     ['飲まないことにはまっちゃの味は分かりません。', '飲んだうえでまっちゃの味は分かりません。', '飲むとしてもまっちゃの味は分かりません。'],
     '飲まないことにはまっちゃの味は分かりません。', ['nai-koto-ni-wa']),
    ('L04', S2, ['K2'], 'Kamu mau ikut kelas upacara teh. Bilang mau cari tahu dulu:',
     ['茶道について調べたうえで教室に入ります。', '茶道について調べる前に教室に入ります。', '茶道について調べたものの教室に入りません。'],
     '茶道について調べたうえで教室に入ります。', ['ta-ue-de']),
    ('L04', S3, ['K3'], 'Daun mulai merah. Bilang makin dingin makin merah:',
     ['寒くなるにつれてもみじが赤くなります。', '寒くなるとしてもみじが赤くなります。', '寒くなるもののもみじが赤くなります。'],
     '寒くなるにつれてもみじが赤くなります。', ['ni-tsurete']),
    ('L04', S3, ['K3'], 'Ajak temanmu jalan menyusuri Sungai Kamo:',
     ['かもがわにそって歩きましょう。', 'かもがわから駅へ帰りましょう。', 'かもがわの近くで休みましょう。'],
     'かもがわにそって歩きましょう。', ['ni-sotte']),
    ('L04', S3, ['K3'], 'Bus di halte ini datang tiap tiga puluh menit. Jelaskan:',
     ['三十分ごとにバスが来ます。', '三十分前にバスが来ました。', '三十分でバスが来ます。'],
     '三十分ごとにバスが来ます。', ['goto-ni']),
    ('L04', S4, ['K1'], 'Ada origami setengah jadi di meja. Ceritakan:',
     ['作りかけの折り紙がつくえにあります。', '作ったばかりの折り紙がつくえにあります。', '新しい折り紙がつくえにあります。'],
     '作りかけの折り紙がつくえにあります。', ['kake']),
    ('L04', S4, ['K1'], 'Kamu tinggal di Kyoto bersama keluarga. Ceritakan:',
     ['かぞくとともに京都に住んでいます。', 'かぞくのために京都に住んでいます。', 'かぞくはおおさかに住んでいます。'],
     'かぞくとともに京都に住んでいます。', ['to-tomo-ni']),
    ('L04', S5, ['K2'], 'Ada banyak torii. Tebak bahwa ini pasti Fushimi Inari:',
     ['鳥居がたくさんあるからふしみいなりにちがいありません。', '鳥居がたくさんあるからふしみいなりとはかぎりません。',
      '鳥居がたくさんあるからふしみいなりなんてびっくりしました。'],
     '鳥居がたくさんあるからふしみいなりにちがいありません。', ['ni-chigainai']),
    ('L04', S5, ['K2'], 'Besok ada ujian. Bilang kamu gugup sekali:',
     ['試験の前はきんちょうしてしょうがありません。', '試験の前はきんちょうするおそれがあります。', '試験の前はきんちょうぎみです。'],
     '試験の前はきんちょうしてしょうがありません。', ['te-shouganai']),
    ('L04', S5, ['K2'], 'Kepalamu sakit, mungkin karena kurang tidur. Ceritakan:',
     ['寝不足のせいか頭が痛いです。', '寝不足ではないのに頭が痛いです。', '寝不足ばかりでなく頭が痛いです。'],
     '寝不足のせいか頭が痛いです。', ['sei-ka']),
    ('L04', S6, ['K3'], 'Kamu janji kabari begitu tiba di penginapan:',
     ['旅館につきしだいれんらくします。', '旅館につくとしてもれんらくします。', '旅館についたもののれんらくします。'],
     '旅館につきしだいれんらくします。', ['shidai']),
    ('L04', S6, ['K3'], 'Kalaupun pindah ke Nagoya, kamu tidak lupa Kyoto. Pamit ke temanmu:',
     ['名古屋へいくとしても京都を忘れません。', '名古屋へいくので京都を忘れます。', '名古屋へいくたびに京都を忘れます。'],
     '名古屋へいくとしても京都を忘れません。', ['to-shitemo']),
    ('L09', S2, ['K2'], 'Lengkapi: asal hafal tata kramanya, siapa pun bisa.',
     ('お作法', '覚えればだれでも出来ます。', ['さえ', 'しか', 'ごと']), 'さえ', ['sae-ba']),
    ('L09', S4, ['K1'], 'Lengkapi: kamu dapat ongkos transportasi di samping gaji.',
     ('給料', 'こうつうひももらいます。', ['にくわえて', 'にそって', 'にかけて']), 'にくわえて', ['ni-kuwaete']),
    ('L07', S6, ['K3'], 'Tulis: Berawal dari kuliah di luar negeri, saya jadi suka Jepang.',
     [
         'りゅうがくをきっかけににほんがすきになりました',
         'りゅうがくをきっかけに、にほんがすきになりました',
         '留学をきっかけに、日本が好きになりました',
         '留学をきっかけに、にほんが好きになりました',
         '留学をきっかけに、日本がすきになりました',
         '留学をきっかけに、にほんがすきになりました',
         'りゅうがくをきっかけに、日本が好きになりました',
         'りゅうがくをきっかけに、日本がすきになりました',
     ], None, ['wo-kikkake-ni']),
    ('L07', S5, ['K2'], 'Tulis: Cerita itu pasti bohong.',
     [
         'そのはなしはうそにきまっています',
         'その話はうそに決まっています',
         'その話は嘘に決まっています',
         'その話はうそにきまっています',
         'その話は嘘にきまっています',
         'そのはなしはうそに決まっています',
         'そのはなしは嘘に決まっています',
         'その話はウソに決まっています',
         'その話はウソにきまっています',
         'その話は、うそに決まっています',
         'その話は、嘘に決まっています',
         'そのはなしは、うそにきまっています',
     ], None, ['ni-kimatteiru']),
]


def build_ticket_nagoya(kamus):
    return build_ticket(kamus, SPEC, LIMIT, 'tn', TICKET_ID, 'kyoto', 'nagoya', TICKET_PASS_SCORE,
                        text('Tes Tiket Kyoto → Nagoya', 'Kyoto → Nagoya Ticket Test'),
                        text('Hari Terakhir di Kyoto sebelum Pindah ke Nagoya', 'Last Day in Kyoto before Moving to Nagoya'),
                        names=(('名古屋', 'なごや', 'Nagoya'), ('なごや', 'なごや', 'Nagoya')))
