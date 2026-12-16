"""Tes tiket Kota 7 Nagoya -> Kota 8 Yokohama (`tiket-yokohama`), bentuknya sama dengan n3/ticket_nagoya.py.

20 soal tanpa bantuan dari materi Nagoya (Paw 145–168): 16 soal situasi `L04`, 2 isian `L09`, dan 2 ketik `L07`.
Tema: hari terakhir di Nagoya sebelum pindah ke Yokohama. Tag butirnya dihitung dari kalimat jawaban lewat kamus Paw
Nagoya, jadi hanya kata, pola, dan kanji yang sudah diajarkan sampai Paw 168 yang boleh muncul.
"""
from n4.common import text
from n3.ticket_osaka import build_ticket

TICKET_ID = 'tiket-yokohama'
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
      '名古屋にすぎませんしゃちほこです。'],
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
    ('L04', S2, ['K2'], 'Jelaskan dua sisi miso katsu: enak, tapi kalorinya banyak:',
     ['みそカツはおいしいはんめん、カロリーが多いです。',
      'みそカツはおいしいものだから、カロリーが多いです。',
      'みそカツはおいしいくらいなら、カロリーが多いです。'],
     'みそカツはおいしいはんめん、カロリーが多いです。', ['hanmen']),
    ('L04', S2, ['K3'], 'Kereta lama datangnya. Bilang daripada menunggu, lebih baik jalan kaki:',
     ['電車を待つくらいなら、歩いて行きます。',
      '電車を待つところ、歩いて行きます。',
      '電車を待つほどではありません、歩いて行きます。'],
     '電車を待つくらいなら、歩いて行きます。', ['kurai-nara']),
    ('L04', S3, ['K3'], 'Kamu coba lewat jalan pintas, ternyata cepat sampai di Osu:',
     ['抜け道を行ったところ、早くおおすに着きました。',
      '抜け道を行ったくらいなら、早くおおすに着きました。',
      '抜け道を行ったどころか、早くおおすに着きました。'],
     '抜け道を行ったところ、早くおおすに着きました。', ['ta-tokoro']),
    ('L04', S3, ['K3'], 'Bukannya matahari muncul, malah hujan mulai turun. Ceritakan:',
     ['太陽が出るどころか、雨がふりだしました。',
      '太陽が出るばかりか、雨がふりだしました。',
      '太陽が出るにしても、雨がふりだしました。'],
     '太陽が出るどころか、雨がふりだしました。', ['dokoro-ka']),
    ('L04', S3, ['K1'], 'Jelaskan bahwa acara TV ini cocok untuk orang dewasa:',
     ['この番組は大人むきです。',
      'この番組は大人にしろです。',
      'この番組は大人とはです。'],
     'この番組は大人むきです。', ['muki']),
    ('L09', S1, ['K1'], 'Lengkapi: Kastil Nagoya populer bukan hanya bagi orang Jepang, juga orang asing.',
     ('名古屋城はにほんじん', '外国人にも人気があります。', ['にかぎらず', 'にかぎって', 'におうじて']),
     'にかぎらず', ['ni-kagirazu']),
    ('L04', S4, ['K2'], 'Jelaskan bahwa Prefektur Aichi nomor satu dalam ekspor mobil:',
     ['愛知県は車の輸出において一番です。',
      '愛知県は車の輸出にあたって一番です。',
      '愛知県は車の輸出にこたえて一番です。'],
     '愛知県は車の輸出において一番です。', ['ni-oite']),
    ('L04', S4, ['K2'], 'Kamu sedang sangat sibuk, bukan saatnya jalan-jalan:',
     ['忙しくて、旅行どころではありません。',
      '忙しくて、旅行かねません。',
      '忙しくて、旅行つつあります。'],
     '忙しくて、旅行どころではありません。', ['dokoro-dewa-nai']),
    ('L04', S4, ['K3'], 'Di museum kereta, bilang kereta masa depan sedang menuju selesai:',
     ['未来の電車が完成しつつあります。',
      '未来の電車が完成につきです。',
      '未来の電車が完成からするとです。'],
     '未来の電車が完成しつつあります。', ['tsutsu-aru']),
    ('L09', S4, ['K3'], 'Lengkapi pengumuman: museum kereta tutup karena perbaikan.',
     ('鉄道館は工事', '、休みです。', ['につき', 'において', 'にこたえて']),
     'につき', ['ni-tsuki']),
    ('L04', S5, ['K3'], 'Di akuarium, bilang kalau memelihara lumba-lumba harus bertanggung jawab:',
     ['イルカを育てるいじょうは、責任を持つべきです。',
      'イルカを育てるそうになりました、責任を持つべきです。',
      'イルカを育てるづらいです、責任を持つべきです。'],
     'イルカを育てるいじょうは、責任を持つべきです。', ['ijou-wa']),
    ('L04', S5, ['K3'], 'Meski skornya banyak, tim Dragons tetap kalah. Ceritakan:',
     ['ドラゴンズは得点が多いにもかかわらず、負けました。',
      'ドラゴンズは得点が多いにかかわらず、負けました。',
      'ドラゴンズは得点が多いぬきました、負けました。'],
     'ドラゴンズは得点が多いにもかかわらず、負けました。', ['ni-mo-kakawarazu']),
    ('L07', S6, ['K2'], 'Tulis untuk menyemangati teman: Kamu sih, pasti lulus.',
     ['君のことだからきっと合格するでしょう', 'きみのことだからきっとごうかくするでしょう'],
     None, ['koto-dakara']),
    ('L07', S6, ['K3'], 'Tulis sebelum berangkat ke Yokohama: Saya tidak akan melupakan Nagoya.',
     ['名古屋の事は忘れるまい', 'なごやのことはわすれるまい'],
     None, ['mai']),
]


def build_ticket_yokohama(kamus):
    return build_ticket(kamus, SPEC, LIMIT, 'ty', TICKET_ID, 'nagoya', 'yokohama', TICKET_PASS_SCORE,
                        text('Tes Tiket Nagoya → Yokohama', 'Nagoya → Yokohama Ticket Test'),
                        text('Hari Terakhir di Nagoya sebelum Pindah ke Yokohama',
                             'Last Day in Nagoya before Moving to Yokohama'))
