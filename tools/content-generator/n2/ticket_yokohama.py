"""Tes tiket Kota 8 Shizuoka -> Kota 9 Yokohama (`tiket-yokohama`), bentuknya sama dengan n2/ticket_tokyo.py.

20 soal tanpa bantuan dari materi Shizuoka (Paw 169–192): 16 soal situasi `L04`, 2 isian `L09`, dan 2 ketik `L07`.
Tema: hari terakhir di Shizuoka sebelum pindah ke Yokohama. Tag butirnya dihitung dari kalimat jawaban lewat kamus Paw
Shizuoka, jadi hanya kata, pola, dan kanji yang sudah diajarkan sampai Paw 192 yang boleh muncul.
"""
from n4.common import text
from n3.ticket_osaka import build_ticket

TICKET_ID = 'tiket-yokohama'
TICKET_PASS_SCORE = 0.85
LIMIT = 192

S1, S2, S3 = '1. Fuji & Kebun Teh', '2. Sungai & Kastil Sunpu', '3. Shimizu & Panen'
S4, S5, S6 = '4. Izu & Onsen Atami', '5. Hamamatsu & Kereta Uap', '6. Kriya, Sehat & Pamit'

# (jenis, bagian, can-do, petunjuk, pilihan atau (sebelum, sesudah, pilihan), jawaban, pola)
SPEC = [
    ('L04', S1, ['K1'], 'Ceritakan bahwa pemandangan ini khas yang hanya ada di Shizuoka:',
     ['この景色は静岡ならではです。',
      'この景色は静岡にすぎません。',
      'この景色は静岡ほどではありません。'],
     'この景色は静岡ならではです。', ['nara-dewa']),
    ('L04', S1, ['K1'], 'Sampaikan dugaan sangat kuat bahwa pemandangan Shizuoka pasti luar biasa:',
     ['静岡の景色はすばらしいにそういありません。',
      '静岡の景色はすばらしいとはかぎりません。',
      '静岡の景色はすばらしいわけではありません。'],
     '静岡の景色はすばらしいにそういありません。', ['ni-soui-nai']),
    ('L04', S1, ['K2'], 'Jelaskan bahwa teh panen baru jadi setelah melewati musim dingin yang panjang:',
     ['新茶は長い冬をへてできます。',
      '新茶は長い冬をぬきにしてできます。',
      '新茶は長い冬にかわってできます。'],
     '新茶は長い冬をへてできます。', ['wo-hete']),
    ('L04', S2, ['K1'], 'Gambarkan bahwa air Shiraito berwarna putih seakan-akan salju:',
     ['しらいとの水は雪であるかのように白いです。',
      'しらいとの水は雪どころか白いです。',
      'しらいとの水は雪にもかかわらず白いです。'],
     'しらいとの水は雪であるかのように白いです。', ['ka-no-you-ni']),
    ('L04', S2, ['K2'], 'Ceritakan bahwa begitu tiba di air terjun, hujan langsung mulai turun:',
     ['滝に着くやいなや、雨がふりだしました。',
      '滝に着くまえに、雨がふりだしました。',
      '滝に着くまで、雨がふりだしました。'],
     '滝に着くやいなや、雨がふりだしました。', ['ya-ina-ya']),
    ('L09', S2, ['K2'], 'Lengkapi: Shizuoka menjaga kastil bersama seluruh kota.',
     ('静岡は町', 'お城を守ります。', ['をあげて', 'をよそに', 'をぬきにして']),
     'をあげて', ['wo-agete']),
    ('L04', S3, ['K2'], 'Jelaskan bahwa tanpa ikan musiman, masakan tidak bisa dibuat:',
     ['旬の魚をぬきにしては、料理は作れません。',
      '旬の魚のおかげで、料理は作れません。',
      '旬の魚をこえては、料理は作れません。'],
     '旬の魚をぬきにしては、料理は作れません。', ['wo-nuki-ni-shite']),
    ('L04', S3, ['K2'], 'Beri tahu bahwa tak kenal musim semi maupun gugur, pasar tetap ramai:',
     ['春といわず秋といわず、市場はにぎやかです。',
      '春はおろか秋にも、市場はにぎやかではありません。',
      '春にかぎって、市場はにぎやかです。'],
     '春といわず秋といわず、市場はにぎやかです。', ['to-iwazu']),
    ('L04', S3, ['K3'], 'Bandingkan: ikan kering lain soal, tetapi untuk ikan segar kesegarannya penting:',
     ['ひものならともかく、鮮魚は鮮度が大切です。',
      'ひもののおかげで、鮮魚は鮮度が大切です。',
      'ひものにかわって、鮮魚は鮮度が大切です。'],
     'ひものならともかく、鮮魚は鮮度が大切です。', ['nara-tomokaku']),
    ('L04', S3, ['K3'], 'Jelaskan bahwa Shizuoka tidak hanya menghasilkan teh, tetapi juga beras:',
     ['静岡はお茶にとどまらず、米も作ります。',
      '静岡はお茶をぬきにして、米も作ります。',
      '静岡はお茶にかぎって、米も作ります。'],
     '静岡はお茶にとどまらず、米も作ります。', ['ni-todomarazu']),
    ('L04', S4, ['K2'], 'Ceritakan bahwa wisatawan datang ke Izu melampaui batas negara:',
     ['国をこえて、いずへ観光客が来ます。',
      '国にかわって、いずへ観光客が来ます。',
      '国にそって、いずへ観光客が来ます。'],
     '国をこえて、いずへ観光客が来ます。', ['wo-koete']),
    ('L04', S4, ['K2'], 'Ceritakan bahwa begitu masuk musim panas, tepi laut Izu menjadi ramai:',
     ['夏ともなると、いずの海辺はにぎやかです。',
      '夏にもかかわらず、いずの海辺はにぎやかです。',
      '夏にはんして、いずの海辺はにぎやかです。'],
     '夏ともなると、いずの海辺はにぎやかです。', ['to-mo-naruto']),
    ('L04', S4, ['K3'], 'Beri tahu teman bahwa onsen ini punya sisi yang agak tidak praktis:',
     ['このおんせんは、すこし不便なところがあります。',
      'このおんせんは、すこし不便なほどではありません。',
      'このおんせんは、すこし不便なわけではありません。'],
     'このおんせんは、すこし不便なところがあります。', ['tokoro-ga-aru']),
    ('L04', S5, ['K3'], 'Ungkapkan tekad kuat bahwa kamu pasti akan menjadi musisi terkenal:',
     ['きっと有名な音楽家になってみせます。',
      'きっと有名な音楽家になってしまいました。',
      'きっと有名な音楽家になるどころではありません。'],
     'きっと有名な音楽家になってみせます。', ['te-miseru']),
    ('L04', S5, ['K3'], 'Peringatkan teman bahwa sudah terlambat kalau kereta sudah berangkat:',
     ['列車が出てからではおそいです。',
      '列車が出てからならいいです。',
      '列車が出てもかまいません。'],
     '列車が出てからではおそいです。', ['te-kara-dewa-osoi']),
    ('L09', S5, ['K2'], 'Lengkapi: jangankan Danau Hamana, ke taman pun tidak bisa pergi.',
     ('はまなこ', '、公園にも行けません。', ['はおろか', 'にかわって', 'をあげて']),
     'はおろか', ['wa-oroka']),
    ('L04', S6, ['K3'], 'Jelaskan bahwa tidak ada pilihan lain selain memakai kain katun:',
     ['木綿の布地を使うほかありません。',
      '木綿の布地を使うまでもありません。',
      '木綿の布地を使うわけではありません。'],
     '木綿の布地を使うほかありません。', ['hoka-nai']),
    ('L04', S6, ['K3'], 'Peringatkan bahwa sekarang bukan waktunya bermain-main:',
     ['今は遊んでいるばあいではありません。',
      '今は遊んでいてもかまいません。',
      '今は遊んでいるわけではありません。'],
     '今は遊んでいるばあいではありません。', ['te-iru-baai-dewa-nai']),
    ('L07', S6, ['K2'], 'Tulis sebelum berangkat: Tanpa peduli hawa lembap, saya membuka jendela.',
     ['湿気もかまわず、窓をあけました',
      '湿気もかまわず窓をあけました',
      '湿気もかまわず、窓を開けました',
      '湿気もかまわず窓を開けました',
      '湿気も構わず、窓を開けました',
      '湿気も構わず窓を開けました',
      '湿気も構わず、窓をあけました',
      '湿気も構わず窓をあけました',
      '湿気もかまわず、まどをあけました',
      '湿気もかまわずまどをあけました',
      'しっけもかまわず、窓をあけました',
      'しっけもかまわず窓をあけました',
      'しっけもかまわず、窓を開けました',
      'しっけもかまわず窓を開けました',
      'しっけもかまわず、まどをあけました',
      'しっけもかまわずまどをあけました'],
     None, ['mo-kamawazu']),
    ('L07', S6, ['K3'], 'Tulis sebelum pindah ke Yokohama: Perjalanan tidak selalu mudah.',
     ['旅路はかならずしもらくではありません',
      '旅路は、かならずしもらくではありません',
      '旅路はかならずしも楽ではありません',
      '旅路は、かならずしも楽ではありません',
      '旅路は必ずしもらくではありません',
      '旅路は、必ずしもらくではありません',
      '旅路は必ずしも楽ではありません',
      '旅路は、必ずしも楽ではありません',
      'たびじはかならずしもらくではありません',
      'たびじは、かならずしもらくではありません',
      'たびじはかならずしも楽ではありません',
      'たびじは、かならずしも楽ではありません'],
     None, ['kanarazushimo']),
]


PROMPTS_EN = {
    'Ceritakan bahwa pemandangan ini khas yang hanya ada di Shizuoka:':
        'Say that this view is unique to Shizuoka:',
    'Sampaikan dugaan sangat kuat bahwa pemandangan Shizuoka pasti luar biasa:':
        'Express a strong conviction that the scenery in Shizuoka must be amazing:',
    'Jelaskan bahwa teh panen baru jadi setelah melewati musim dingin yang panjang:':
        'Explain that new-harvest tea comes only after a long winter:',
    'Gambarkan bahwa air Shiraito berwarna putih seakan-akan salju:':
        'Describe how Shiraito water is white as though it were snow:',
    'Ceritakan bahwa begitu tiba di air terjun, hujan langsung mulai turun:':
        'Say that the moment you arrived at the waterfall, it started raining:',
    'Lengkapi: Shizuoka menjaga kastil bersama seluruh kota.':
        'Complete: Shizuoka protects the castle with the whole city.',
    'Jelaskan bahwa tanpa ikan musiman, masakan tidak bisa dibuat:':
        'Explain that without seasonal fish, the dish cannot be made:',
    'Beri tahu bahwa tak kenal musim semi maupun gugur, pasar tetap ramai:':
        'Say that regardless of spring or autumn, the market stays lively:',
    'Bandingkan: ikan kering lain soal, tetapi untuk ikan segar kesegarannya penting:':
        'Compare: dried fish aside, for fresh fish freshness matters:',
    'Jelaskan bahwa Shizuoka tidak hanya menghasilkan teh, tetapi juga beras:':
        'Explain that Shizuoka produces not only tea, but also rice:',
    'Ceritakan bahwa wisatawan datang ke Izu melampaui batas negara:':
        'Say that visitors come to Izu from beyond national borders:',
    'Ceritakan bahwa begitu masuk musim panas, tepi laut Izu menjadi ramai:':
        'Say that once summer arrives, the Izu seaside gets lively:',
    'Beri tahu teman bahwa onsen ini punya sisi yang agak tidak praktis:':
        'Tell your friend that this hot spring has a slightly inconvenient side:',
    'Ungkapkan tekad kuat bahwa kamu pasti akan menjadi musisi terkenal:':
        'Express firm resolve that you will become a famous musician:',
    'Peringatkan teman bahwa sudah terlambat kalau kereta sudah berangkat:':
        'Warn your friend that it is too late once the train has left:',
    'Lengkapi: jangankan Danau Hamana, ke taman pun tidak bisa pergi.':
        'Complete: let alone Lake Hamana, I cannot even go to the park.',
    'Jelaskan bahwa tidak ada pilihan lain selain memakai kain katun:':
        'Explain that there is no choice but to use cotton fabric:',
    'Peringatkan bahwa sekarang bukan waktunya bermain-main:':
        'Warn that now is no time to fool around:',
    'Tulis sebelum berangkat: Tanpa peduli hawa lembap, saya membuka jendela.':
        'Write before leaving: Regardless of the humidity, I opened the window.',
    'Tulis sebelum pindah ke Yokohama: Perjalanan tidak selalu mudah.':
        'Write before moving to Yokohama: The trip is not always easy.',
}


def build_ticket_yokohama(kamus):
    return build_ticket(kamus, SPEC, LIMIT, 'ty', TICKET_ID, 'shizuoka', 'yokohama', TICKET_PASS_SCORE,
                        text('Tes Tiket Shizuoka → Yokohama', 'Shizuoka → Yokohama Ticket Test'),
                        text('Hari Terakhir di Shizuoka sebelum Pindah ke Yokohama',
                             'Last Day in Shizuoka before Moving to Yokohama'),
                        prompts_en=PROMPTS_EN)
