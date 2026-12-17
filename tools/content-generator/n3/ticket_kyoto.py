"""Tes tiket Kota 5 Osaka -> Kota 6 Kyoto (`tiket-kyoto`), bentuknya sama dengan n3/ticket_osaka.py.

20 soal tanpa bantuan dari materi Osaka (Paw 85–108): 16 soal situasi `L04`, 2 isian `L09`, dan 2 ketik `L07`.
Tema: hari terakhir di Osaka sebelum pindah ke Kyoto. Tag butirnya dihitung dari kalimat jawaban lewat kamus Paw, jadi
hanya kata, pola, dan kanji yang sudah diajarkan sampai Paw 108 yang boleh muncul.
"""
from n4.common import text
from n3.ticket_osaka import build_ticket

TICKET_ID = 'tiket-kyoto'
TICKET_PASS_SCORE = 0.85
LIMIT = 120

S1, S2, S3 = '1. Kantor & Pamitan', '2. Makan & Belanja', '3. Kebiasaan & Rumah'
S4, S5, S6 = '4. Festival & Cuaca', '5. Rapat & Sekolah', '6. Kenangan Osaka'

# (jenis, bagian, can-do, petunjuk, pilihan atau (sebelum, sesudah, pilihan), jawaban, pola)
SPEC = [
    ('L04', S1, ['K1'], 'Kamu baru saja tiba di kantor pagi ini. Beri tahu seniormu:',
     ['会社に着いたばかりです。', '会社に着くつもりでした。', '会社に着くはずがありません。'],
     '会社に着いたばかりです。', ['ta-bakari']),
    ('L04', S1, ['K1'], 'Di kantormu, karyawan wajib pakai seragam. Jelaskan ke pegawai baru:',
     ['社員はせいふくを着ることになっています。', '社員はせいふくを着てばかりいます。', '社員はせいふくを着るわけがありません。'],
     '社員はせいふくを着ることになっています。', ['koto-ni-natteiru']),
    ('L04', S1, ['K1'], 'Kamu bekerja di Osaka sebagai penerjemah. Perkenalkan dirimu:',
     ['つうやくとして働いています。', 'つうやくについて話しています。', 'つうやくのために働いています。'],
     'つうやくとして働いています。', ['toshite']),
    ('L04', S2, ['K2'], 'Temanmu tanya soal takoyaki. Bilang makin dimakan makin enak:',
     ['たこやきは食べれば食べるほどおいしいです。', 'たこやきは食べたばかりです。', 'たこやきは食べずに来ました。'],
     'たこやきは食べれば食べるほどおいしいです。', ['ba-hodo']),
    ('L04', S2, ['K2'], 'Hari ini ada potongan harga, jadi barangnya murah. Jelaskan ke temanmu:',
     ['今日はねびきだから、安いわけです。', '今日はねびきだから、安いわけがありません。', '今日はねびきなのに、高いです。'],
     '今日はねびきだから、安いわけです。', ['wake-da']),
    ('L04', S2, ['K2'], 'Ada jam bermerek yang murah sekali. Bilang jam itu tidak mungkin asli:',
     ['この時計が本物のわけがありません。', 'この時計は本物になりがちです。', 'この時計は本物のふりをしました。'],
     'この時計が本物のわけがありません。', ['wake-ganai']),
    ('L04', S2, ['K2'], 'Kamu bingung mau beli oleh-oleh apa. Usulkan kue manis:',
     ['おみやげにおかしなんかどうですか。', 'おみやげにおかしを食べずに来ました。', 'おみやげはおかしだらけです。'],
     'おみやげにおかしなんかどうですか。', ['nanka']),
    ('L04', S3, ['K3'], 'Temanmu tanya akhir pekanmu. Bilang kamu tidur melulu:',
     ['休みは寝てばかりいます。', '休みは寝たばかりです。', '休みは寝るわけにはいきません。'],
     '休みは寝てばかりいます。', ['te-bakari']),
    ('L04', S3, ['K3'], 'Kamu lupa mematikan lampu kamar. Akui ke teman serumah:',
     ['電気がつけっぱなしでした。', '電気をつけたばかりでした。', '電気をつけるべきでした。'],
     '電気がつけっぱなしでした。', ['ppanashi']),
    ('L04', S3, ['K3'], 'Setiap kali datang ke Osaka, kamu makan takoyaki. Ceritakan:',
     ['おおさかに来るたびにたこやきを食べます。', 'おおさかに来たとたんにたこやきを食べます。', 'おおさかに来るくせにたこやきを食べます。'],
     'おおさかに来るたびにたこやきを食べます。', ['tabini']),
    ('L04', S4, ['K2'], 'Kembang api festival indah sekali, sampai kamu mau nangis. Ceritakan:',
     ['花火はなきたいくらいきれいでした。', '花火はなきたいわけではありません。', '花火はなくことはありません。'],
     '花火はなきたいくらいきれいでした。', ['kurai']),
    ('L04', S4, ['K2'], 'Begitu kamu keluar rumah, hujan turun. Ceritakan:',
     ['外に出たとたん、雨がふりだしました。', '外に出るたびに、雨がふりだしました。', '外に出ないで、雨がふりだしました。'],
     '外に出たとたん、雨がふりだしました。', ['totan']),
    ('L04', S5, ['K1'], 'Temanmu cemas soal presentasi. Bilang tidak perlu khawatir:',
     ['心配することはありません。', '心配するわけです。', '心配してばかりいます。'],
     '心配することはありません。', ['koto-wa-nai']),
    ('L04', S5, ['K1'], 'Besok ujian. Jelaskan kenapa kamu tidak bisa bolos:',
     ['明日は試験だから、休むわけにはいきません。', '明日は試験だから、休んでもかまいません。', '明日は試験だから、休むことはありません。'],
     '明日は試験だから、休むわけにはいきません。', ['wake-ni-wa-ikanai']),
    ('L04', S6, ['K3'], 'Dibanding Tokyo, sewa di Osaka murah. Jelaskan ke teman dari Kyoto:',
     ['とうきょうにくらべて、おおさかはやちんが安いです。', 'とうきょうのわりに、おおさかはやちんが高いです。',
      'とうきょうのほうが、おおさかよりやちんが安いです。'],
     'とうきょうにくらべて、おおさかはやちんが安いです。', ['nikurabete']),
    ('L04', S6, ['K3'], 'Sekalipun meninggalkan Osaka, kamu tidak akan lupa. Pamit ke temanmu:',
     ['たとえおおさかをはなれても、忘れません。', 'おおさかをはなれたので、忘れるはずです。',
      'おおさかをはなれる前に、忘れてしまいました。'],
     'たとえおおさかをはなれても、忘れません。', ['tatoe-temo']),
    ('L09', S3, ['K3'], 'Lengkapi: kamu mencatat supaya tidak lupa.',
     ('忘れない', 'メモをします。', ['ように', 'ために', 'ことに']), 'ように', ['youni-mokuteki']),
    ('L09', S5, ['K1'], 'Lengkapi: telat lima menit juga tidak apa-apa.',
     ('5分遅れても', '。', ['かまいません', 'いけません', 'なりません']), 'かまいません', ['temo-kamawanai']),
    ('L07', S1, ['K1'], 'Tulis: Bagi saya, Osaka adalah kota yang istimewa.',
     [
         'わたしにとっておおさかはとくべつなまちです',
         'わたしにとって、おおさかはとくべつなまちです',
         '私にとって、大阪は特別な町です',
         '私にとって、大阪は特別な街です',
         '私にとって、おおさかは特別な町です',
         'わたしにとって、大阪は特別な町です',
         '私にとって、大阪はとくべつな町です',
         '私にとって、大阪は特別なまちです',
         'わたしにとって、大阪はとくべつなまちです',
         '私にとって、おおさかはとくべつなまちです',
     ], None, ['nitotte']),
    ('L07', S6, ['K3'], 'Tulis: Karena sudah datang ke Osaka, saya mau makan takoyaki.',
     [
         'おおさかにきたからには、たこやきをたべたいです',
         '大阪に来たからには、たこ焼きを食べたいです',
         '大阪に来たからには、たこやきを食べたいです',
         '大阪にきたからには、たこ焼きを食べたいです',
         '大阪に来たからには、たこやきをたべたいです',
         'おおさかに来たからには、たこやきを食べたいです',
         'おおさかに来たからには、たこやきをたべたいです',
         'おおさかにきたからには、たこやきを食べたいです',
         '大阪にきたからには、たこやきをたべたいです',
     ], None, ['karaniwa']),
]


PROMPTS_EN = {
    'Kamu baru saja tiba di kantor pagi ini. Beri tahu seniormu:':
        'You just arrived at the office this morning. Tell your senior:',
    'Di kantormu, karyawan wajib pakai seragam. Jelaskan ke pegawai baru:':
        'At your office, staff are required to wear uniforms. Explain to a new hire:',
    'Kamu bekerja di Osaka sebagai penerjemah. Perkenalkan dirimu:':
        'You work in Osaka as an interpreter. Introduce yourself:',
    'Temanmu tanya soal takoyaki. Bilang makin dimakan makin enak:':
        'Your friend asks about takoyaki. Say it gets tastier the more you eat:',
    'Hari ini ada potongan harga, jadi barangnya murah. Jelaskan ke temanmu:':
        'There is a discount today, so things are cheap. Explain to your friend:',
    'Ada jam bermerek yang murah sekali. Bilang jam itu tidak mungkin asli:':
        'A designer watch is suspiciously cheap. Say there is no way it is real:',
    'Kamu bingung mau beli oleh-oleh apa. Usulkan kue manis:':
        'You are not sure what souvenir to buy. Suggest sweets:',
    'Temanmu tanya akhir pekanmu. Bilang kamu tidur melulu:':
        'Your friend asks about your weekend. Say you did nothing but sleep:',
    'Kamu lupa mematikan lampu kamar. Akui ke teman serumah:':
        'You forgot to turn off the room light. Admit it to your roommate:',
    'Setiap kali datang ke Osaka, kamu makan takoyaki. Ceritakan:':
        'Every time you come to Osaka, you eat takoyaki. Say this:',
    'Kembang api festival indah sekali, sampai kamu mau nangis. Ceritakan:':
        'The festival fireworks are so pretty you almost cried. Say this:',
    'Begitu kamu keluar rumah, hujan turun. Ceritakan:':
        'The moment you stepped outside, it started raining. Say this:',
    'Temanmu cemas soal presentasi. Bilang tidak perlu khawatir:':
        'Your friend is nervous about a presentation. Say there is no need to worry:',
    'Besok ujian. Jelaskan kenapa kamu tidak bisa bolos:':
        'There is an exam tomorrow. Explain why you cannot skip it:',
    'Dibanding Tokyo, sewa di Osaka murah. Jelaskan ke teman dari Kyoto:':
        'Compared to Tokyo, rent in Osaka is cheap. Explain to a friend from Kyoto:',
    'Sekalipun meninggalkan Osaka, kamu tidak akan lupa. Pamit ke temanmu:':
        'Even if you leave Osaka, you will not forget it. Say goodbye to your friend:',
    'Lengkapi: kamu mencatat supaya tidak lupa.':
        'Complete: you take notes so that you do not forget.',
    'Lengkapi: telat lima menit juga tidak apa-apa.':
        'Complete: being five minutes late is fine too.',
    'Tulis: Bagi saya, Osaka adalah kota yang istimewa.':
        'Write: To me, Osaka is a special city.',
    'Tulis: Karena sudah datang ke Osaka, saya mau makan takoyaki.':
        'Write: Since I have come all the way to Osaka, I want to eat takoyaki.',
}


def build_ticket_kyoto(kamus):
    return build_ticket(kamus, SPEC, LIMIT, 'tq', TICKET_ID, 'osaka', 'kyoto', TICKET_PASS_SCORE,
                        text('Tes Tiket Osaka → Kyoto', 'Osaka → Kyoto Ticket Test'),
                        text('Hari Terakhir di Osaka sebelum Pindah ke Kyoto', 'Last Day in Osaka before Moving to Kyoto'),
                        # `きた` pada tq-20 adalah 来た (datang), bukan 北 (utara).
                        item_fixes={'tq-20': ({'vocab:paw-19:north'}, ['vocab:kimasu'])},
                        prompts_en=PROMPTS_EN)
