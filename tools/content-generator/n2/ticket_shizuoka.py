"""Tes tiket Kota 7 Nagoya -> Kota 8 Shizuoka (`tiket-shizuoka`), bentuknya sama dengan n3/ticket_nagoya.py.

20 soal tanpa bantuan dari materi Nagoya (Paw 145–168): 16 soal situasi `L04`, 2 isian `L09`, dan 2 ketik `L07`.
Tema: hari terakhir di Nagoya sebelum pindah ke Shizuoka. Tag butirnya dihitung dari kalimat jawaban lewat kamus Paw
Nagoya, jadi hanya kata, pola, dan kanji yang sudah diajarkan sampai Paw 168 yang boleh muncul.
"""
from n4.common import text
from n3.ticket_osaka import build_ticket

TICKET_ID = 'tiket-shizuoka'
TICKET_PASS_SCORE = 0.85
LIMIT = 168

S1, S2, S3 = '1. Kastil & Kuil', '2. Cuaca & Rasa', '3. Osu & Menara TV'
S4, S5, S6 = '4. Pabrik & Museum', '5. Akuarium & Dragons', '6. Inuyama & Pamit'

# (jenis, bagian, can-do, petunjuk, pilihan atau (sebelum, sesudah, pilihan), jawaban, pola)
SPEC = [
    ('L04', S1, ['K1'], 'Seiring pembangunan, Stasiun Nagoya makin besar. Ceritakan:',
     ['名古屋の駅は開発にともなって大きくなりました。',
      '名古屋の駅は開発におうじて大きくなりました。',
      '名古屋の駅は開発にかぎって大きくなりました。'],
     '名古屋の駅は開発にともなって大きくなりました。', ['ni-tomonatte']),
    ('L04', S1, ['K1'], 'Di loket tiket, jelaskan bahwa tarif berubah sesuai umur:',
     ['ねんれいにおうじて料金が変わります。',
      'ねんれいにともなって料金が変わります。',
      'ねんれいにかぎらず料金が変わります。'],
     'ねんれいにおうじて料金が変わります。', ['ni-oujite']),
    ('L04', S1, ['K1'], 'Temanmu tanya ciri khas Nagoya. Sebutkan shachihoko:',
     ['名古屋といえばしゃちほこです。',
      '名古屋というのはしゃちほこです。',
      '名古屋はしゃちほこにすぎません。'],
     '名古屋といえばしゃちほこです。', ['to-ieba']),
    ('L04', S1, ['K2'], 'Ceritakan bahwa kamu berdoa sepenuh hati di Kuil Atsuta:',
     ['あつたじんぐうで心をこめていのりました。',
      'あつたじんぐうで心にかわっていのりました。',
      'あつたじんぐうで心にはんしていのりました。'],
     'あつたじんぐうで心をこめていのりました。', ['wo-komete']),
    ('L04', S2, ['K2'], 'Ramalan bilang cerah, tapi malah salju menumpuk. Ceritakan:',
     ['予報にはんして、雪が積もりました。',
      '予報にかわって、雪が積もりました。',
      '予報におうじて、雪が積もりました。'],
     '予報にはんして、雪が積もりました。', ['ni-hanshite']),
    ('L04', S2, ['K2'], 'Badai salju masih berlangsung. Jelaskan selama itu bus tidak jalan:',
     ['吹雪が続くかぎり、バスは走りません。',
      '吹雪が続くものだから、バスは走りません。',
      '吹雪が続くはんめん、バスは走りません。'],
     '吹雪が続くかぎり、バスは走りません。', ['kagiri']),
    ('L04', S2, ['K2'], 'Jelaskan dua sisi miso katsu: enak, tapi kalorinya tinggi:',
     ['みそカツはおいしいはんめん、カロリーが高いです。',
      'みそカツはおいしいものだから、カロリーが高いです。',
      'みそカツはおいしいくらいなら、カロリーが高いです。'],
     'みそカツはおいしいはんめん、カロリーが高いです。', ['hanmen']),
    ('L04', S2, ['K3'], 'Kereta lama datangnya. Bilang daripada menunggu, lebih baik jalan kaki:',
     ['電車を待つくらいなら、歩いて行きます。',
      '電車を待つばかりか、歩いて行きます。',
      '電車を待つにしても、歩いて行きます。'],
     '電車を待つくらいなら、歩いて行きます。', ['kurai-nara']),
    ('L04', S3, ['K3'], 'Kamu coba lewat jalan pintas, ternyata cepat sampai di Osu:',
     ['抜け道を通ったところ、早くおおすに着きました。',
      '抜け道を通ったくらいなら、早くおおすに着きました。',
      '抜け道を通ったどころか、早くおおすに着きました。'],
     '抜け道を通ったところ、早くおおすに着きました。', ['ta-tokoro']),
    ('L04', S3, ['K3'], 'Bukannya matahari muncul, malah hujan mulai turun. Ceritakan:',
     ['太陽が出るどころか、雨がふりだしました。',
      '太陽が出るばかりか、雨がふりだしました。',
      '太陽が出るにしても、雨がふりだしました。'],
     '太陽が出るどころか、雨がふりだしました。', ['dokoro-ka']),
    ('L04', S3, ['K1'], 'Jelaskan bahwa toko ini tenang dan cocok untuk belajar:',
     ['この店は静かで勉強むきです。',
      'この店は静かで勉強ばかりです。',
      'この店は静かで勉強についてです。'],
     'この店は静かで勉強むきです。', ['muki']),
    ('L09', S1, ['K1'], 'Lengkapi: Kastil Nagoya populer bukan hanya bagi orang Jepang, juga orang asing.',
     ('名古屋城はにほんじん', '外国人にも人気があります。', ['にかぎらず', 'にかぎって', 'におうじて']),
     'にかぎらず', ['ni-kagirazu']),
    ('L04', S4, ['K2'], 'Jelaskan bahwa Prefektur Aichi nomor satu di Jepang dalam ekspor mobil:',
     ['愛知県は車の輸出において日本一です。',
      '愛知県は車の輸出にあたって日本一です。',
      '愛知県は車の輸出にこたえて日本一です。'],
     '愛知県は車の輸出において日本一です。', ['ni-oite']),
    ('L04', S4, ['K2'], 'Kamu sedang sangat sibuk, bukan saatnya jalan-jalan:',
     ['忙しくて、旅行どころではありません。',
      '忙しくて、旅行しかねません。',
      '忙しくて、旅行するつもりです。'],
     '忙しくて、旅行どころではありません。', ['dokoro-dewa-nai']),
    ('L04', S4, ['K3'], 'Di museum kereta, bilang kereta masa depan sedang menuju selesai:',
     ['未来の電車が完成しつつあります。',
      '未来の電車が完成したはずです。',
      '未来の電車が完成しかねません。'],
     '未来の電車が完成しつつあります。', ['tsutsu-aru']),
    ('L09', S4, ['K3'], 'Lengkapi pengumuman: museum kereta tutup karena perbaikan.',
     ('鉄道館は工事', '、休みです。', ['につき', 'において', 'にこたえて']),
     'につき', ['ni-tsuki']),
    ('L04', S5, ['K3'], 'Di akuarium, bilang kalau memelihara lumba-lumba harus bertanggung jawab:',
     ['イルカを育てるいじょうは、責任を持つべきです。',
      'イルカを育てるくらいなら、責任を持つべきです。',
      'イルカを育てるどころか、責任を持つべきです。'],
     'イルカを育てるいじょうは、責任を持つべきです。', ['ijou-wa']),
    ('L04', S5, ['K3'], 'Meski skornya banyak, tim Dragons tetap kalah. Ceritakan:',
     ['ドラゴンズは得点が多かったにもかかわらず、負けました。',
      'ドラゴンズは得点が多かったものだから、負けました。',
      'ドラゴンズは得点が多かったおかげで、負けました。'],
     'ドラゴンズは得点が多かったにもかかわらず、負けました。', ['ni-mo-kakawarazu']),
    ('L07', S6, ['K2'], 'Tulis untuk menyemangati teman: Kamu sih, pasti lulus.',
     ['君のことだから、きっと合格するでしょう',
      'きみのことだから、きっと合格するでしょう',
      '君のことだから、きっとごうかくするでしょう',
      'きみのことだから、きっとごうかくするでしょう'],
     None, ['koto-dakara']),
    ('L07', S6, ['K3'], 'Tulis sebelum berangkat ke Shizuoka: Saya tidak akan melupakan Nagoya.',
     ['名古屋のことは忘れるまい',
      '名古屋のことは忘れまい',
      '名古屋の事は忘れるまい',
      '名古屋の事は忘れまい',
      '名古屋のことを忘れるまい',
      '名古屋のことを忘れまい',
      '名古屋の事を忘れるまい',
      '名古屋の事を忘れまい',
      'なごやのことはわすれるまい',
      'なごやのことはわすれまい',
      'なごやのことをわすれるまい',
      'なごやのことをわすれまい'],
     None, ['mai']),
]

PROMPTS_EN = {
    'Seiring pembangunan, Stasiun Nagoya makin besar. Ceritakan:':
        'Along with development, Nagoya Station is getting bigger. Say this:',
    'Di loket tiket, jelaskan bahwa tarif berubah sesuai umur:':
        'At the ticket counter, explain that the fare changes depending on age:',
    'Temanmu tanya ciri khas Nagoya. Sebutkan shachihoko:':
        'Your friend asks what Nagoya is known for. Mention shachihoko:',
    'Ceritakan bahwa kamu berdoa sepenuh hati di Kuil Atsuta:':
        'Say that you prayed with all your heart at Atsuta Shrine:',
    'Ramalan bilang cerah, tapi malah salju menumpuk. Ceritakan:':
        'The forecast said sunny, yet snow piled up instead. Say this:',
    'Badai salju masih berlangsung. Jelaskan selama itu bus tidak jalan:':
        'The snowstorm is still going on. Explain that buses do not run while it lasts:',
    'Jelaskan dua sisi miso katsu: enak, tapi kalorinya tinggi:':
        'Explain both sides of miso katsu: tasty, yet high in calories:',
    'Kereta lama datangnya. Bilang daripada menunggu, lebih baik jalan kaki:':
        'The train is taking long. Say you would rather walk than wait:',
    'Kamu coba lewat jalan pintas, ternyata cepat sampai di Osu:':
        'You took a shortcut and ended up reaching Osu quickly:',
    'Bukannya matahari muncul, malah hujan mulai turun. Ceritakan:':
        'Far from the sun coming out, it started raining instead. Say this:',
    'Jelaskan bahwa toko ini tenang dan cocok untuk belajar:':
        'Explain that this shop is quiet and suited for studying:',
    'Lengkapi: Kastil Nagoya populer bukan hanya bagi orang Jepang, juga orang asing.':
        'Complete: Nagoya Castle is popular not only with Japanese people, but also with foreigners.',
    'Jelaskan bahwa Prefektur Aichi nomor satu di Jepang dalam ekspor mobil:':
        'Explain that Aichi Prefecture ranks first in Japan in car exports:',
    'Kamu sedang sangat sibuk, bukan saatnya jalan-jalan:':
        'You are very busy right now; it is no time for a trip:',
    'Di museum kereta, bilang kereta masa depan sedang menuju selesai:':
        'At the train museum, say the train of the future is nearing completion:',
    'Lengkapi pengumuman: museum kereta tutup karena perbaikan.':
        'Complete the notice: the train museum is closed due to construction.',
    'Di akuarium, bilang kalau memelihara lumba-lumba harus bertanggung jawab:':
        'At the aquarium, say that if you raise dolphins, you must take responsibility:',
    'Meski skornya banyak, tim Dragons tetap kalah. Ceritakan:':
        'Even though they scored a lot, the Dragons still lost. Say this:',
    'Tulis untuk menyemangati teman: Kamu sih, pasti lulus.':
        'Write to cheer up a friend: Knowing you, you will surely pass.',
    'Tulis sebelum berangkat ke Shizuoka: Saya tidak akan melupakan Nagoya.':
        'Write before leaving for Shizuoka: I will never forget Nagoya.',
}


def build_ticket_shizuoka(kamus):
    return build_ticket(kamus, SPEC, LIMIT, 'ts', TICKET_ID, 'nagoya', 'shizuoka', TICKET_PASS_SCORE,
                        text('Tes Tiket Nagoya → Shizuoka', 'Nagoya → Shizuoka Ticket Test'),
                        text('Hari Terakhir di Nagoya sebelum Pindah ke Shizuoka',
                             'Last Day in Nagoya before Moving to Shizuoka'),
                        prompts_en=PROMPTS_EN)
