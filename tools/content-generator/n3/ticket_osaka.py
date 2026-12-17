"""Tes tiket Kota 4 Kobe -> Kota 5 Osaka (`tiket-osaka`), bentuknya sama dengan n4/ticket_kobe.py.

20 soal tanpa bantuan dari materi Kobe (Paw 61–84): 16 soal situasi `L04`, 2 isian `L09`, dan 2 ketik `L07`.
Tema: hari terakhir di Kobe sebelum pindah ke Osaka. Tag butirnya dihitung dari kalimat jawaban lewat kamus Paw
(n3/kegiatan_osaka.py), jadi hanya kata, pola, dan kanji yang sudah diajarkan sampai Paw 84 yang boleh muncul.
"""
import core
from n4.common import text

# Tag homofon palsu dari pemotong kamus (mis. わけ -> 分ける, くらい -> 暗い, にとって -> 取る).
_HOMOPHONE_DROPS = (
    ({'wake-da', 'wake-ganai', 'wake-ni-wa-ikanai'}, '分け', 'vocab:wakemasu'),
    ({'kurai'}, '暗', 'vocab:paw-37:dark-a'),
    ({'nitotte'}, '取', 'vocab:torimasu'),
)

TICKET_ID = 'tiket-osaka'
TICKET_PASS_SCORE = 0.85
LIMIT = 96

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
     ['いいにおいがします。', 'いいにおいが見えます。', 'いいにおいを聞きます。'],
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
     ['さめないうちに食べましょう。', 'さめてから食べましょう。', 'さめないあいだに食べました。'],
     'さめないうちに食べましょう。', ['uchi-ni']),
    ('L04', S6, ['K4'], 'Kamu menyesal dulu kurang belajar:',
     ['もっとべんきょうすればよかったです。', 'もっとべんきょうしたらいいです。', 'もっとべんきょうするはずです。'],
     'もっとべんきょうすればよかったです。', ['ba-yokatta']),
    ('L04', S6, ['K4'], 'Temanmu sudah janji datang ke pesta perpisahan, tapi tidak datang:',
     ['やくそくしたのに、ともだちは来ませんでした。', 'やくそくしたので、ともだちは来ませんでした。',
      'やくそくしたから、ともだちは来ました。'],
     'やくそくしたのに、ともだちは来ませんでした。', ['noni-padahal']),
    ('L07', S6, ['K1'], 'Tulis ke Atum: "Saya memutuskan pindah ke Osaka."',
     [
         'おおさかにひっこすことにしました',
         'おおさかへひっこすことにしました',
         '大阪に引っ越すことにしました',
         '大阪へ引っ越すことにしました',
         '大阪にひっこすことにしました',
         '大阪へひっこすことにしました',
         'おおさかに引っ越すことにしました',
         'おおさかへ引っ越すことにしました',
         '大阪に引越すことにしました',
         '大阪へ引越すことにしました',
     ], None, ['koto-ni-suru']),
    ('L07', S6, ['K4'], 'Di peron, kabari Atum: "Semoga kita bisa bertemu lagi di Osaka."',
     [
         'またおおさかであえるといいですね',
         'おおさかでまたあえるといいですね',
         'またおおさかであえるといいです',
         'また大阪で会えるといいですね',
         'また大阪で会えるといいです',
         '大阪でまた会えるといいですね',
         '大阪でまた会えるといいです',
         'また、大阪で会えるといいですね',
         'また、おおさかであえるといいですね',
         '大阪で、また会えるといいですね',
         'また大阪であえるといいですね',
         'またおおさかで会えるといいですね',
     ], None, ['to-ii']),
]


PROMPTS_EN = {
    'Kamu sudah memutuskan pindah ke Osaka. Beri tahu tetangga sebelahmu:':
        'You have decided to move to Osaka. Tell your next-door neighbor:',
    'Kantor memindahkanmu ke Osaka, bukan keputusanmu sendiri. Jelaskan ke pemilik rumah:':
        'Your office is transferring you to Osaka, not your own choice. Explain to the landlord:',
    'Besok kamu pergi seharian. Minta tetangga menyimpankan paketmu:':
        'You are out all day tomorrow. Ask your neighbor to hold your package:',
    'Petugas bilang paketmu seharusnya sampai hari ini. Sampaikan ke temanmu:':
        'The courier said your package should arrive today. Tell your friend:',
    'Pagi ini kamu terburu-buru dan cuma sempat makan roti. Jawab pertanyaan temanmu:':
        'You were in a rush this morning and only had bread. Answer your friend:',
    'Manajer menyuruhmu datang lebih awal besok.':
        'The manager told you to come earlier tomorrow.',
    'Di klinik, jelaskan bahwa kadang-kadang kepalamu sakit:':
        'At the clinic, explain that you sometimes get headaches:',
    'Dari dapur tercium bau enak. Beri tahu temanmu:':
        'A nice smell is coming from the kitchen. Tell your friend:',
    'Tadi cerah, lalu tiba-tiba hujan mulai turun:':
        'It was clear earlier, then suddenly it started raining:',
    'Di papan balai warga tertulis acara gratis. Jelaskan ke temanmu:':
        'The community hall board says the event is free. Explain to your friend:',
    'Temanmu meminjamkan sepeda, jadi kamu sempat naik kereta:':
        'Your friend lent you a bicycle, so you caught the train:',
    'Petunjuk siaga bencana: kalau ada gempa, larilah ke tempat tinggi.':
        'Disaster guide: in case of an earthquake, run to high ground.',
    'Ketua warga menyuruhmu mencabut rumput, padahal kamu tidak mau. Ceritakan ke temanmu:':
        'The neighborhood head made you pull weeds even though you did not want to. Tell your friend:',
    'Kamu baru mau tidur, lalu telepon berbunyi:':
        'You were just about to go to sleep when the phone rang:',
    'Temanmu tanya kebiasaanmu. Kamu selalu jalan kaki tiap pagi:':
        'Your friend asks about your habit. You make a point of walking every morning:',
    'Nabe sudah matang. Ajak teman makan sebelum dingin:':
        'The hot pot is ready. Invite your friend to eat before it gets cold:',
    'Kamu menyesal dulu kurang belajar:':
        'You regret not studying more earlier:',
    'Temanmu sudah janji datang ke pesta perpisahan, tapi tidak datang:':
        'Your friend promised to come to the farewell party, yet did not show up:',
    'Tulis ke Atum: "Saya memutuskan pindah ke Osaka."':
        'Write to Atum: "I decided to move to Osaka."',
    'Di peron, kabari Atum: "Semoga kita bisa bertemu lagi di Osaka."':
        'On the platform, message Atum: "I hope we can meet again in Osaka."',
}


def build_ticket_osaka(kamus):
    return build_ticket(kamus, SPEC, LIMIT, 'to', TICKET_ID, 'kobe', 'osaka', TICKET_PASS_SCORE,
                        text('Tes Tiket Kobe → Osaka', 'Kobe → Osaka Ticket Test'),
                        text('Hari Terakhir di Kobe sebelum Pindah ke Osaka', 'Last Day in Kobe before Moving to Osaka'),
                        prompts_en=PROMPTS_EN)


def _expand_accept(variants):
    """Sertakan versi tanpa koma internal (、) agar pengetikan dengan atau tanpa koma sama-sama diterima."""
    out = []
    for variant in variants:
        if variant not in out:
            out.append(variant)
        if '、' in variant:
            stripped = variant.replace('、', '')
            if stripped not in out:
                out.append(stripped)
    return out


def _clean_items(qid, canonical, pats, items, item_fixes=None):
    pat_set = set(pats)
    drop = set()
    add = []
    for required_pats, keep_kanji, bad_item in _HOMOPHONE_DROPS:
        if (pat_set & required_pats) and keep_kanji not in canonical:
            drop.add(bad_item)
    if item_fixes and qid in item_fixes:
        q_drop, q_add = item_fixes[qid]
        drop.update(q_drop)
        add.extend(q_add)
    return list(dict.fromkeys([item for item in items if item not in drop] + add))


def build_ticket(kamus, spec, limit, prefix, ticket_id, from_city, to_city, pass_score, title, theme,
                 names=(), item_fixes=None, prompts_en=None):
    """Tes tiket kota tanpa unit lama: tag butir dihitung dari kalimat jawaban lewat kamus Paw sampai Paw `limit`."""
    questions = []
    with kamus.active():
        added_names = []
        for jp, kana, romaji in names:
            if jp not in core.DICT:
                core.DICT[jp] = {'kana': kana, 'romaji': romaji.lower(), 'meaning': romaji, 'en': romaji,
                                 'item': None, 'pos': 'name', 'form': 'base', 'gloss': False}
                added_names.append(jp)
        try:
            for n, (kind, section, can_do, prompt, choices, answer, pats) in enumerate(spec, 1):
                qid = f'{prefix}-{n:02d}'
                if prompts_en is not None:
                    if prompt not in prompts_en:
                        raise SystemExit(f'{qid}: terjemahan Inggris petunjuk tiket belum ada: {prompt}')
                    core.EN.setdefault(prompt, prompts_en[prompt])
                base = {'id': qid, 'type': kind}
                if kind == 'L04':
                    for choice in choices:
                        kamus.check(qid, choice, limit)
                    canonical = answer
                    items, _ = kamus.check(qid, canonical, limit, pats)
                    q = {**base, 'instruction': 'Pilih kalimat yang pas', 'prompt': {'id': prompt}, 'choices': choices,
                         'answer': answer, 'contextual': True}
                elif kind == 'L09':
                    before, after, options = choices
                    for option in options:
                        kamus.check(qid, before + option + after, limit)
                    canonical = before + answer + after
                    items, _ = kamus.check(qid, canonical, limit, pats)
                    q = {**base, 'prompt': {'id': prompt, 'before': before, 'after': after}, 'choices': options,
                         'answer': answer, 'contextual': False}
                else:
                    # Hanya jawaban contoh utama (choices[0]) yang wajib memakai kanji Paw <= limit;
                    # varian accept lain (mis. ketikan kanji alami dari IME) tetap diterima penilai.
                    canonical = choices[0]
                    items, _ = kamus.check(qid, canonical, limit, pats)
                    q = {**base, 'prompt': {'id': prompt}, 'accept': _expand_accept(choices), 'contextual': True}
                q.update({'items': _clean_items(qid, canonical, pats, items, item_fixes),
                          'bare': True, 'section': section, 'canDo': can_do})
                questions.append(q)
        finally:
            for jp in added_names:
                del core.DICT[jp]
    return {
        'id': ticket_id,
        'fromCity': from_city,
        'toCity': to_city,
        'passScore': pass_score,
        'title': title,
        'theme': theme,
        'questions': questions,
    }
