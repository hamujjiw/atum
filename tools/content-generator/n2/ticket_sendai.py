"""Tes tiket Kota 10 Tokyo -> Kota 11 Sendai (`tiket-sendai`), bentuknya sama dengan n2/ticket_tokyo.py.

20 soal tanpa bantuan dari materi Tokyo (Paw 217–240): 16 soal situasi `L04`, 2 isian `L09`, dan 2 ketik `L07`.
Tema: hari terakhir di Tokyo sebelum pindah ke Sendai. Tag butirnya dihitung dari kalimat jawaban lewat kamus Paw
Tokyo, jadi hanya kata, pola, dan kanji yang sudah diajarkan sampai Paw 240 yang boleh muncul.
"""
from n4.common import text
from n3.ticket_osaka import build_ticket

TICKET_ID = 'tiket-sendai'
TICKET_PASS_SCORE = 0.85
LIMIT = 240

S1, S2, S3 = '1. Shibuya & Ginza', '2. Asakusa & Teknologi', '3. Marunouchi & Hukum'
S4, S5, S6 = '4. Lingkungan & Kampus', '5. Sastra & Keseharian', '6. Tekad & Pamit ke Sendai'

# (jenis, bagian, can-do, petunjuk, pilihan atau (sebelum, sesudah, pilihan), jawaban, pola)
SPEC = [
    ('L04', S1, ['K1'], 'Ceritakan bahwa kecuali jalan menanjaknya, jalan di kota ini lebar:',
     ['坂道をのぞいて、この町の道は広いです。',
      '坂道ゆえに、この町の道は広いです。',
      '坂道にひきかえ、この町の道は広いです。'],
     '坂道をのぞいて、この町の道は広いです。', ['wo-nozoite']),
    ('L04', S1, ['K1'], 'Sampaikan bahwa terlepas dari harganya, kamu suka baju warna merah muda sakura:',
     ['値段はべつとして、桜色の服が好きです。',
      '値段しだいで、桜色の服が好きです。',
      '値段にひきかえ、桜色の服が好きです。'],
     '値段はべつとして、桜色の服が好きです。', ['wa-betsu-toshite']),
    ('L04', S1, ['K1'], 'Puji bahwa Tokyo memang sepadan dengan namanya sebagai ibu kota Jepang:',
     ['東京はにほんの首都だけのことはあります。',
      '東京はにほんの首都というわけではありません。',
      '東京はにほんの首都ほどのことではありません。'],
     '東京はにほんの首都だけのことはあります。', ['dake-no-koto-wa-aru']),
    ('L04', S1, ['K2'], 'Beri tahu teman bahwa toko tren itu mahal, tapi setidaknya masih mending dekat stasiun:',
     ['流行の店は高いけど、駅に近いだけましです。',
      '流行の店は高いけど、駅に近いばかりです。',
      '流行の店は高いけど、駅に近いともかぎりません。'],
     '流行の店は高いけど、駅に近いだけましです。', ['dake-mashi-da']),
    ('L04', S2, ['K2'], 'Bandingkan bahwa berbanding terbalik dengan bengkel yang tenang, Shibuya sangat ramai:',
     ['静かなこうぼうにひきかえ、渋谷はとてもにぎやかです。',
      '静かなこうぼうをつうじて、渋谷はとてもにぎやかです。',
      '静かなこうぼうのうえでは、渋谷はとてもにぎやかです。'],
     '静かなこうぼうにひきかえ、渋谷はとてもにぎやかです。', ['ni-hikikae']),
    ('L04', S2, ['K2'], 'Jelaskan bahwa meskipun tekniknya bagus, penempaan setiap hari tetap diperlukan:',
     ['技術が良いとはいえ、毎日の鍛錬が必要です。',
      '技術が良いゆえに、毎日の鍛錬が必要です。',
      '技術が良いところへ、毎日の鍛錬が必要です。'],
     '技術が良いとはいえ、毎日の鍛錬が必要です。', ['to-wa-ie']),
    ('L04', S2, ['K3'], 'Sampaikan dengan rendah hati bahwa rancanganmu masih tak sebanding dengan teknik maestro:',
     ['私の設計は名匠の技術にはおよびません。',
      '私の設計は名匠の技術にかぎります。',
      '私の設計は名匠の技術にこしたことはありません。'],
     '私の設計は名匠の技術にはおよびません。', ['ni-wa-oyobanai']),
    ('L09', S3, ['K2'], 'Lengkapi: karena sudah naik jabatan, saya berusaha dengan penuh tanggung jawab.',
     ('昇進した', '、責任をもってがんばります。', ['うえは', 'ところで', 'ところへ']),
     'うえは', ['ue-wa']),
    ('L04', S3, ['K3'], 'Luruskan di kantor bahwa hanya menentukan arah bukan berarti masalah sudah selesai:',
     ['方針を決めただけでは、問題が終わったことにはなりません。',
      '方針を決めただけでは、問題が終わったというわけです。',
      '方針を決めただけでは、問題が終わったにこしたことはありません。'],
     '方針を決めただけでは、問題が終わったことにはなりません。', ['koto-ni-wa-naranai']),
    ('L04', S3, ['K2'], 'Sampaikan penilaian bahwa dilihat dari standarnya, berkas lamaran ini bagus:',
     ['きじゅんからいうと、この志願書類は良いです。',
      'きじゅんをのぞいて、この志願書類は良いです。',
      'きじゅんにひきかえ、この志願書類は良いです。'],
     'きじゅんからいうと、この志願書類は良いです。', ['kara-iu-to']),
    ('L04', S3, ['K3'], 'Jelaskan bahwa melalui persidangan, kamu memahami konstitusi itu penting:',
     ['裁判をつうじて、憲法が大切だと分かります。',
      '裁判をのぞいて、憲法が大切だと分かります。',
      '裁判はさておき、憲法が大切だと分かります。'],
     '裁判をつうじて、憲法が大切だと分かります。', ['wo-tsuujite']),
    ('L04', S4, ['K2'], 'Sampaikan bahwa tergantung usaha semua orang, lingkungan bisa menjadi bersih:',
     ['皆の努力しだいで、環境はきれいになります。',
      '皆の努力をとわず、環境はきれいになります。',
      '皆の努力にひきかえ、環境はきれいになります。'],
     '皆の努力しだいで、環境はきれいになります。', ['shidai-de']),
    ('L04', S4, ['K2'], 'Jelaskan secara resmi bahwa oleh karena pemanasan global, musim panas Tokyo amat terik:',
     ['温暖化ゆえに、夏の東京はひじょうに暑いです。',
      '温暖化をのぞいて、夏の東京はひじょうに暑いです。',
      '温暖化をとわず、夏の東京はひじょうに暑いです。'],
     '温暖化ゆえに、夏の東京はひじょうに暑いです。', ['yue-ni']),
    ('L04', S4, ['K3'], 'Tenangkan teman bahwa meskipun kuliahnya sulit, bukan berarti tidak bisa dipahami:',
     ['講義が難しいからといって、分からないというわけではありません。',
      '講義が難しいからといって、分からないというわけです。',
      '講義が難しいからといって、分からないにかぎります。'],
     '講義が難しいからといって、分からないというわけではありません。', ['to-iu-wake-dewa-nai']),
    ('L04', S5, ['K2'], 'Ceritakan bahwa karena karya di museum seni banyak, tidak habis diapresiasi dalam sehari:',
     ['美術館の作品が多いので、一日では鑑賞しきれません。',
      '美術館の作品が多いので、一日では鑑賞しがたいです。',
      '美術館の作品が多いので、一日では鑑賞するばかりです。'],
     '美術館の作品が多いので、一日では鑑賞しきれません。', ['kirenai']),
    ('L09', S5, ['K2'], 'Lengkapi papan larangan: tertulis dilarang keras memotret di ruang sidang.',
     ('ほうていで写真をとる', 'と書いてあります。', ['べからず', 'にかぎる', 'だけましだ']),
     'べからず', ['bekarazu']),
    ('L04', S5, ['K3'], 'Ingatkan bahwa di tempat umum tidak sepantasnya melanggar tata krama:',
     ['公共の場所でマナーに違反するものではありません。',
      '公共の場所でマナーに違反するにかぎります。',
      '公共の場所でマナーに違反するばかりです。'],
     '公共の場所でマナーに違反するものではありません。', ['mono-dewa-nai']),
    ('L04', S6, ['K3'], 'Ungkapkan tekad bahwa tanpa bersabar, keberhasilan besar tidak dapat diraih:',
     ['忍耐することなしに、大きなせいこうはできません。',
      '忍耐したところで、大きなせいこうはできません。',
      '忍耐するにつけて、大きなせいこうはできません。'],
     '忍耐することなしに、大きなせいこうはできません。', ['koto-nashi-ni']),
    ('L07', S6, ['K2'], 'Tulis untuk menenangkan diri sebelum pindah: Kalaupun cemas dari sekarang, hasilnya tidak akan berubah.',
     ['今から心配したところで、けっかは変わりません',
      '今から心配したところで、けっかはかわりません',
      '今から心配したところで、結果は変わりません',
      '今から心配したところで、結果はかわりません',
      '今からしんぱいしたところで、けっかはかわりません',
      '今からしんぱいしたところで、結果は変わりません',
      'いまから心配したところで、けっかはかわりません',
      'いまから心配したところで、結果は変わりません',
      'いまからしんぱいしたところで、けっかはかわりません',
      'いまからしんぱいしたところで、結果は変わりません'],
     None, ['tokoro-de']),
    ('L07', S6, ['K3'], 'Tulis sebelum berangkat ke Sendai: Terhitung hari ini, kuliah di Tokyo resmi berakhir.',
     ['今日をもって、東京の講義を修了します',
      '今日をもって、東京の講義を終了します',
      '今日をもって、東京の講義は修了します',
      '今日をもって、東京の講義は終了します',
      '今日をもって、東京の講義は終わりです',
      '今日をもって、東京の講義をしゅうりょうします',
      '今日をもって、東京のこうぎをしゅうりょうします',
      '今日をもって、とうきょうのこうぎをしゅうりょうします',
      'きょうをもって、東京の講義を修了します',
      'きょうをもって、とうきょうのこうぎをしゅうりょうします',
      '今日をもって、東京の講義を終えます',
      'きょうをもって、とうきょうのこうぎをおえます',
      '今日をもって、東京の講義が終わります',
      'きょうをもって、とうきょうのこうぎがおわります'],
     None, ['wo-motte']),
]


PROMPTS_EN = {
    'Ceritakan bahwa kecuali jalan menanjaknya, jalan di kota ini lebar:':
        'Say that except for the sloped streets, the roads in this city are wide:',
    'Sampaikan bahwa terlepas dari harganya, kamu suka baju warna merah muda sakura:':
        'Say that aside from the price, you like the cherry-blossom pink outfit:',
    'Puji bahwa Tokyo memang sepadan dengan namanya sebagai ibu kota Jepang:':
        'Praise Tokyo as truly living up to its name as the capital of Japan:',
    'Beri tahu teman bahwa toko tren itu mahal, tapi setidaknya masih mending dekat stasiun:':
        'Tell your friend the trendy shop is pricey, though at least it is near the station:',
    'Bandingkan bahwa berbanding terbalik dengan bengkel yang tenang, Shibuya sangat ramai:':
        'Contrast: in sharp contrast to the quiet workshop, Shibuya is very lively:',
    'Jelaskan bahwa meskipun tekniknya bagus, penempaan setiap hari tetap diperlukan:':
        'Explain that even with strong technique, daily practice is still needed:',
    'Sampaikan dengan rendah hati bahwa rancanganmu masih tak sebanding dengan teknik maestro:':
        'Say humbly that your design still cannot compare to the master artisan\'s skill:',
    'Lengkapi: karena sudah naik jabatan, saya berusaha dengan penuh tanggung jawab.':
        'Complete: now that I have been promoted, I work with full responsibility.',
    'Luruskan di kantor bahwa hanya menentukan arah bukan berarti masalah sudah selesai:':
        'Clarify at the office that just setting a direction does not mean the problem is solved:',
    'Sampaikan penilaian bahwa dilihat dari standarnya, berkas lamaran ini bagus:':
        'Give an assessment that judging by the standard, this application is good:',
    'Jelaskan bahwa melalui persidangan, kamu memahami konstitusi itu penting:':
        'Explain that through the trial, you came to understand the constitution matters:',
    'Sampaikan bahwa tergantung usaha semua orang, lingkungan bisa menjadi bersih:':
        'Say that depending on everyone\'s effort, the environment can become clean:',
    'Jelaskan secara resmi bahwa oleh karena pemanasan global, musim panas Tokyo amat terik:':
        'Explain formally that due to global warming, summer in Tokyo is extremely hot:',
    'Tenangkan teman bahwa meskipun kuliahnya sulit, bukan berarti tidak bisa dipahami:':
        'Reassure your friend that just because the lecture is hard does not mean it cannot be understood:',
    'Ceritakan bahwa karena karya di museum seni banyak, tidak habis diapresiasi dalam sehari:':
        'Say that because the art museum has so many works, you cannot take them all in within a day:',
    'Lengkapi papan larangan: tertulis dilarang keras memotret di ruang sidang.':
        'Complete the sign: it states that taking photos in the courtroom is strictly forbidden.',
    'Ingatkan bahwa di tempat umum tidak sepantasnya melanggar tata krama:':
        'Remind someone that in public places one ought not to break manners:',
    'Ungkapkan tekad bahwa tanpa bersabar, keberhasilan besar tidak dapat diraih:':
        'Express resolve that without patience, great success cannot be achieved:',
    'Tulis untuk menenangkan diri sebelum pindah: Kalaupun cemas dari sekarang, hasilnya tidak akan berubah.':
        'Write to calm yourself before moving: Even if you worry now, the result will not change.',
    'Tulis sebelum berangkat ke Sendai: Terhitung hari ini, kuliah di Tokyo resmi berakhir.':
        'Write before leaving for Sendai: As of today, my lectures in Tokyo officially end.',
}


def build_ticket_sendai(kamus):
    return build_ticket(kamus, SPEC, LIMIT, 'tsd', TICKET_ID, 'tokyo', 'sendai', TICKET_PASS_SCORE,
                        text('Tes Tiket Tokyo → Sendai', 'Tokyo → Sendai Ticket Test'),
                        text('Hari Terakhir di Tokyo sebelum Pindah ke Sendai',
                             'Last Day in Tokyo before Moving to Sendai'),
                        prompts_en=PROMPTS_EN)
