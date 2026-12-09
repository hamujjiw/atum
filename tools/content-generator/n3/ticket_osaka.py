"""Tes tiket Kota 4 Kobe -> Kota 5 Osaka (`tiket-osaka`), bentuknya sama dengan n4/ticket_kobe.py.

20 soal tanpa bantuan dari materi Kobe (Paw 61–84): 16 soal situasi `L04`, 2 isian `L09`, dan 2 ketik `L07`.
Tema: hari terakhir di Kobe sebelum pindah ke Osaka. Tag butirnya dihitung dari kalimat jawaban lewat kamus Paw
(n3/kegiatan_osaka.py), jadi hanya kata, pola, dan kanji yang sudah diajarkan sampai Paw 84 yang boleh muncul.
"""
from n4.common import text

TICKET_ID = 'tiket-osaka'
TICKET_PASS_SCORE = 0.85
LIMIT = 84

S1, S2, S3 = '1. Pindahan & Tetangga', '2. Paket & Pesan', '3. Kesehatan & Cuaca'
S4, S5, S6 = '4. Balai Warga & Kereta', '5. Kerja Bakti & Kafe', '6. Makan & Perpisahan'

# (jenis, bagian, can-do, petunjuk, pilihan atau (sebelum, sesudah, pilihan), jawaban, pola)
SPEC = [
    ('L04', S1, ['K1'], 'Kamu sudah memutuskan pindah ke Osaka. Beri tahu tetangga sebelahmu:',
     ['おおさかにひっこすことにしました。', 'おおさかにひっこしたことがあります。', 'おおさかにひっこすはずがありません。'],
     'おおさかにひっこすことにしました。', ['koto-ni-suru']),
    ('L04', S1, ['K1'], 'Kantor memindahkanmu ke Osaka, bukan keputusanmu sendiri. Jelaskan ke pemilik rumah:',
     ['しごとで、おおさかにてんきんすることになりました。', 'しごとで、おおさかにてんきんしようとしています。',
      'しごとで、おおさかにてんきんしてほしいです。'],
     'しごとで、おおさかにてんきんすることになりました。', ['koto-ni-naru']),
    ('L04', S1, ['K1'], 'Besok kamu pergi seharian. Minta tetangga menyimpankan paketmu:',
     ['あしたのにもつを、あずかってほしいんですが。', 'あしたのにもつを、あずかったことがあります。',
      'あしたのにもつを、あずかるはずがありません。'],
     'あしたのにもつを、あずかってほしいんですが。', ['te-hoshii']),
    ('L04', S2, ['K2'], 'Petugas bilang paketmu seharusnya sampai hari ini. Sampaikan ke temanmu:',
     ['にもつは、きょうつくはずです。', 'にもつは、きょうつくはずがありません。', 'にもつは、きょうつくことにしています。'],
     'にもつは、きょうつくはずです。', ['hazu-da']),
    ('L04', S2, ['K2'], 'Pagi ini kamu terburu-buru dan cuma sempat makan roti. Jawab pertanyaan temanmu:',
     ['パンしか食べませんでした。', 'パンだけ食べませんでした。', 'パンしか食べました。'],
     'パンしか食べませんでした。', ['shika-nai']),
    ('L09', S2, ['K2'], 'Manajer menyuruhmu datang lebih awal besok.',
     ('あしたは早く来る', 'いわれました。', ['ように', 'ために', 'ことに']), 'ように', ['youni-iwareta']),
    ('L04', S3, ['K3'], 'Di klinik, jelaskan bahwa kadang-kadang kepalamu sakit:',
     ['ときどき、あたまがいたくなることがあります。', 'ときどき、あたまがいたくなるはずがありません。',
      'ときどき、あたまがいたくなることにしました。'],
     'ときどき、あたまがいたくなることがあります。', ['koto-ga-aru']),
    ('L04', S3, ['K3'], 'Dari dapur tercium bau enak. Beri tahu temanmu:',
     ['いいにおいがします。', 'いいにおいを見ます。', 'いいにおいがききます。'],
     'いいにおいがします。', ['ga-suru']),
    ('L04', S3, ['K3'], 'Tadi cerah, lalu tiba-tiba hujan mulai turun:',
     ['きゅうに雨がふりだしました。', 'きゅうに雨がふりおわりました。', 'きゅうに雨がふるはずです。'],
     'きゅうに雨がふりだしました。', ['dasu']),
    ('L04', S4, ['K2'], 'Di papan balai warga tertulis acara gratis. Jelaskan ke temanmu:',
     ['こうみんかんのイベントは、むりょうだということです。', 'こうみんかんのイベントは、むりょうしかありません。',
      'こうみんかんのイベントは、むりょうにしました。'],
     'こうみんかんのイベントは、むりょうだということです。', ['to-iu-koto']),
    ('L04', S4, ['K2'], 'Temanmu meminjamkan sepeda, jadi kamu sempat naik kereta:',
     ['ともだちのおかげで、まにあいました。', 'ともだちのせいで、まにあいました。', 'ともだちのおかげで、おくれました。'],
     'ともだちのおかげで、まにあいました。', ['okage-sei']),
    ('L09', S4, ['K3'], 'Petunjuk siaga bencana: kalau ada gempa, larilah ke tempat tinggi.',
     ('じしんの', 'は、たかいところへにげてください。', ['ばあい', 'あいだ', 'うち']), 'ばあい', ['baai-wa']),
    ('L04', S5, ['K4'], 'Ketua warga menyuruhmu mencabut rumput, padahal kamu tidak mau. Ceritakan ke temanmu:',
     ['くさとりをさせられました。', 'くさとりをさせました。', 'くさとりをしたがっています。'],
     'くさとりをさせられました。', ['saserareru']),
    ('L04', S5, ['K4'], 'Kamu baru mau tidur, lalu telepon berbunyi:',
     ['ねようとしたとき、電話がなりました。', 'ねたとき、電話がなろうとしました。', 'ねようとしたので、電話をしました。'],
     'ねようとしたとき、電話がなりました。', ['you-to-suru']),
    ('L04', S5, ['K4'], 'Temanmu tanya kebiasaanmu. Kamu selalu jalan kaki tiap pagi:',
     ['毎朝、さんぽすることにしています。', '毎朝、さんぽすることになりました。', '毎朝、さんぽしたことがあります。'],
     '毎朝、さんぽすることにしています。', ['koto-ni-shiteiru']),
    ('L04', S6, ['K4'], 'Nabe sudah matang. Ajak teman makan sebelum dingin:',
     ['さめないうちに食べましょう。', 'さめたうちに食べましょう。', 'さめないあいだに食べました。'],
     'さめないうちに食べましょう。', ['uchi-ni']),
    ('L04', S6, ['K4'], 'Kamu menyesal dulu kurang belajar:',
     ['もっとべんきょうすればよかったです。', 'もっとべんきょうしたらいいです。', 'もっとべんきょうするはずです。'],
     'もっとべんきょうすればよかったです。', ['ba-yokatta']),
    ('L04', S6, ['K4'], 'Temanmu sudah janji datang ke pesta perpisahan, tapi tidak datang:',
     ['やくそくしたのに、ともだちは来ませんでした。', 'やくそくしたので、ともだちは来ませんでした。',
      'やくそくしたから、ともだちは来ました。'],
     'やくそくしたのに、ともだちは来ませんでした。', ['noni-padahal']),
    ('L07', S6, ['K1'], 'Tulis ke Atum: "Saya memutuskan pindah ke Osaka."',
     ['おおさかにひっこすことにしました', 'おおさかへひっこすことにしました'], None, ['koto-ni-suru']),
    ('L07', S6, ['K4'], 'Di peron, kabari Atum: "Semoga kita bisa bertemu lagi di Osaka."',
     ['またおおさかであえるといいですね', 'おおさかでまたあえるといいですね', 'またおおさかであえるといいです'],
     None, ['to-ii']),
]


def build_ticket_osaka(kamus):
    return build_ticket(kamus, SPEC, LIMIT, 'to', TICKET_ID, 'kobe', 'osaka', TICKET_PASS_SCORE,
                        text('Tes Tiket Kobe → Osaka', 'Kobe → Osaka Ticket Test'),
                        text('Hari Terakhir di Kobe sebelum Pindah ke Osaka', 'Last Day in Kobe before Moving to Osaka'))


def build_ticket(kamus, spec, limit, prefix, ticket_id, from_city, to_city, pass_score, title, theme):
    """Tes tiket kota tanpa unit lama: tag butir dihitung dari kalimat jawaban lewat kamus Paw sampai Paw `limit`."""
    questions = []
    with kamus.active():
        for n, (kind, section, can_do, prompt, choices, answer, pats) in enumerate(spec, 1):
            qid = f'{prefix}-{n:02d}'
            base = {'id': qid, 'type': kind}
            if kind == 'L04':
                for choice in choices:
                    kamus.check(qid, choice, limit)
                items, _ = kamus.check(qid, answer, limit, pats)
                q = {**base, 'instruction': 'Pilih kalimat yang pas', 'prompt': {'id': prompt}, 'choices': choices,
                     'answer': answer, 'contextual': True}
            elif kind == 'L09':
                before, after, options = choices
                for option in options:
                    kamus.check(qid, before + option + after, limit)
                items, _ = kamus.check(qid, before + answer + after, limit, pats)
                q = {**base, 'prompt': {'id': prompt, 'before': before, 'after': after}, 'choices': options,
                     'answer': answer, 'contextual': False}
            else:
                for accept in choices:
                    kamus.check(qid, accept, limit)
                items, _ = kamus.check(qid, choices[0], limit, pats)
                q = {**base, 'prompt': {'id': prompt}, 'accept': choices, 'contextual': True}
            q.update({'items': items, 'bare': True, 'section': section, 'canDo': can_do})
            questions.append(q)
    return {
        'id': ticket_id,
        'fromCity': from_city,
        'toCity': to_city,
        'passScore': pass_score,
        'title': title,
        'theme': theme,
        'questions': questions,
    }
