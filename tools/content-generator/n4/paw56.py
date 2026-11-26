"""Paw 56 (Kota 4 Kobe · Tahap 2 · Tetangga & Paket): Pasti Begitu & Bukan Berarti (〜はずだ / 〜はずがない / 〜わけだ・〜わけではない).

Mengikuti blueprint `docs/Pemetaan_Kobe_N4_atum.md` (paw-56 ← k4-u4):
- 3 pola tata bahasa: `hazu-da`, `hazu-ga-nai`, `wake-da`.
- 6 kanji baru slot 4 Kobe (`kanji_kobe.py`): 荷 (荷物), 遅 (遅れる), 違 (間違える), 必 (必ず), 思 (思う), 方 (作り方).
- 15 kosakata kunci baru Kobe (14 kata blueprint + `omou-v` untuk pembawa `思`, ditambah kata bentukan untuk templat kalimat + rujukan silang kata lama `post-office`, `luggage`, `machigaeru-v`, `miko` tidak perlu — pakai `friend`/`next-door`).
"""
from n4.kobe_common import KobePaw, form, kobe_word, match, step, text, understand


def _build():
    words = [
        # --- 15 kosakata kunci baru Kobe paw-56 ---
        kobe_word('fuzaihyou', 'ふざいひょう', 'slip pemberitahuan paket', 'missed delivery notice', '不在票'),
        kobe_word('posuto', 'ポスト', 'kotak pos', 'mailbox'),
        kobe_word('haitatsu', 'はいたつ', 'pengantaran paket', 'delivery', '配達'),
        kobe_word('henji', 'へんじ', 'balasan', 'reply, answer', '返事'),
        kobe_word('tashika-adv', 'たしか', 'kalau tidak salah', 'if I remember correctly', '確か'),
        kobe_word('douride', 'どうりで', 'pantas saja', 'no wonder', '道理で'),
        kobe_word('betsuni', 'べつに', 'tidak juga, biasa saja', 'not particularly', '別に'),
        kobe_word('kanarazu', 'かならず', 'pasti, selalu tanpa gagal', 'without fail, certainly', '必ず'),
        kobe_word('igai-na', 'いがい', 'tak terduga, mengejutkan', 'unexpected, surprising', '意外'),
        kobe_word('hyouji', 'ひょうじ', 'tampilan, tulisan tertera', 'display, label', '表示'),
        kobe_word('futsuu', 'ふつう', 'biasa, normal', 'ordinary, usual', '普通'),
        kobe_word('okureru-v', 'おくれる', 'terlambat', 'to be late, to be delayed', '遅れる'),
        kobe_word('tsukurikata', 'つくりかた', 'cara membuat', 'how to make', '作り方'),
        kobe_word('omou-v', 'おもう', 'berpikir, merasa', 'to think, to feel', '思う'),
        kobe_word('bangou-kobe', 'へやばんごう', 'nomor kamar', 'room number', '部屋番号'),
        # --- Kata bentukan untuk pola はずだ / はずがない / わけだ・わけではない ---
        form('todoku-kobe', 'とどく', 'sampai (paket/surat)', 'arrive (parcel)', '届く'),
        form('todoita', 'とどいた', 'sudah sampai (paket)', 'arrived (parcel)', '届いた'),
        form('todokanai', 'とどかない', 'tidak sampai (paket)', 'does not arrive', '届かない'),
        form('okureta', 'おくれた', 'terlambat (lampau)', 'was delayed', '遅れた'),
        form('machigaeta', 'まちがえた', 'keliru, salah tulis (lampau)', 'made a mistake', '間違えた'),
        form('machigaenai', 'まちがえない', 'tidak keliru (bentuk -nai)', 'will not mistake', '間違えない'),
        form('iru-plain', 'いる', 'ada (orang/hewan, biasa)', 'is present (plain)'),
        form('konai-kobe', 'こない', 'tidak datang (bentuk -nai)', 'does not come', '来ない'),
        form('kantan-na', 'かんたん', 'mudah, sederhana', 'simple, easy', '簡単'),
        form('kirai-na', 'きらい', 'tidak suka, benci', 'dislike', '嫌い'),
        form('kaita-kobe', 'かいた', 'menulis (bentuk -ta)', 'wrote', '書いた'),
    ]

    p = KobePaw(
        56,
        text('Pasti begitu & bukan berarti', 'Deduction & clarification'),
        words,
        [],
        {
            'hazu-da': {
                'title': '(biasa / Nの)はずです',
                'reason': text(
                    'Pakai はずです sesudah bentuk biasa (atau Nの) untuk menyimpulkan sesuatu yang seharusnya pasti terjadi berdasarkan jadwal, catatan, atau bukti logis.',
                    'Use はずです after a plain form (or Nの) to deduce what ought to be true based on a schedule, record, or logical evidence.',
                ),
            },
            'hazu-ga-nai': {
                'title': '(biasa / Nの)はずがありません',
                'reason': text(
                    'Pakai はずがありません untuk menyatakan sesuatu mustahil atau tidak mungkin terjadi secara logis.',
                    'Use はずがありません to state that something is logically impossible or cannot be the case.',
                ),
            },
            'wake-da': {
                'title': '(biasa / Nな)わけです・〜わけではありません',
                'reason': text(
                    'Pakai わけです untuk kesimpulan alami ("pantas saja begitu"), dan わけではありません untuk meluruskan salah paham ("bukan berarti ~").',
                    'Use わけです for a natural conclusion ("no wonder / that explains why"), and わけではありません to clarify a misunderstanding ("it does not mean that ~").',
                ),
            },
        },
        prev='paw-55',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('荷', 'luggage', 'に'),
        p.make_carrier('遅', 'okureru-v', 'おく'),
        p.make_carrier('違', 'machigaeru-v', 'ちが'),
        p.make_carrier('必', 'kanarazu', 'かなら'),
        p.make_carrier('思', 'omou-v', 'おも'),
        p.make_carrier('方', 'tsukurikata', 'かた'),
    ]

    # --- Langkah 1: hazu-da (seharusnya sampai / berdasarkan bukti & jadwal) ---
    NIMOTSU_HAZU = L('{today}{luggage}が{todoku-kobe}はずです',
                     'Seharusnya hari ini paket barang bawaannya sampai.',
                     'The parcel should arrive today.', 'hazu-da')
    POSUTO_HAZU = L('{posuto}に{fuzaihyou}が{aru-plain}はずです',
                    'Seharusnya ada slip pemberitahuan paket di kotak pos.',
                    'There should be a missed delivery notice in the mailbox.', 'hazu-da')
    TASHIKA_HAZU = L('{tashika-adv}{haitatsu}は{noon}に{kuru-v}はずです',
                     'Kalau tidak salah, pengantarannya seharusnya datang siang hari.',
                     'If I remember right, the delivery should come at noon.', 'hazu-da')
    HENJI_HAZU = L('{friend}から{kanarazu}{henji}が{kuru-v}はずです',
                   'Seharusnya pasti akan datang balasan dari teman.',
                   'A reply should certainly come from my friend.', 'hazu-da')
    YUBIN_HAZU = L('{post-office}は{today}{aiteiru}はずです',
                   'Seharusnya kantor pos hari ini sedang buka.',
                   'The post office should be open today.', 'hazu-da')
    HYOUJI_HAZU = L('{hyouji}に{bangou-kobe}が{kaita-kobe}はずです',
                    'Seharusnya nomor kamar tertulis di label tampilannya.',
                    'The room number should be written on the label.', 'hazu-da')

    # --- Langkah 2: hazu-ga-nai & wake-da (tidak mungkin & pantas saja / bukan berarti) ---
    MACHIGAE_NAI = L('{kanarazu}みたので、{juusho}を{machigaeta}はずがありません',
                     'Karena saya sudah pasti melihatnya, tidak mungkin alamatnya salah tulis.',
                     'Since I definitely checked, there is no way I got the address wrong.', 'hazu-ga-nai')
    OKURERU_NAI = L('{futsuu}は{haitatsu}が{okureru-v}はずがありません',
                    'Biasanya tidak mungkin pengantarannya terlambat.',
                    'Normally, there is no way the delivery would be late.', 'hazu-ga-nai')
    FRIEND_IRU_NAI = L('{rusu}なので、{room}に{iru-plain}はずがありません',
                       'Karena sedang tidak di rumah, tidak mungkin dia ada di kamar.',
                       'Since they are away from home, there is no way they are in the room.', 'hazu-ga-nai')
    DOURIDE_WAKE = L('{bangou-kobe}を{machigaeta}ので、{douride}{todokanai}わけです',
                     'Karena salah menulis nomor kamar, pantas saja paketnya tidak sampai.',
                     'Because the room number was wrong, no wonder it did not arrive.', 'wake-da')
    IGAI_WAKE = L('{tsukurikata}は{igai-na}に{kantan-na}なわけです',
                  'Jadi kesimpulannya cara membuatnya ternyata mudah di luar dugaan.',
                  'So it turns out that how to make it is surprisingly simple.', 'wake-da')
    BETSUNI_WAKE = L('{betsuni}{kirai-na}なわけではありません',
                     'Bukan berarti saya tidak suka kok, biasa saja.',
                     'It does not mean I dislike it; not particularly.', 'wake-da')
    WASURE_WAKE = L('{henji}が{okureta}が、{wasureta}わけではありません',
                    'Memang balasannya terlambat, tetapi bukan berarti saya lupa.',
                    'My reply was late, but it does not mean I forgot.', 'wake-da')

    # --- Langkah 3: Kontras G9 (はずだ ekspektasi logis vs わけだ kesimpulan "pantas saja" vs はずがない mustahil) ---
    CONTRAST_HAZU = L('{luggage}は{today}{todoita}はずです',
                      'Seharusnya paketnya hari ini sudah sampai (ekspektasi berdasar jadwal).',
                      'The parcel should have arrived today (logical expectation).', 'hazu-da')
    CONTRAST_WAKE = L('{fuzaihyou}が{aru-plain}ので、{rusu}だったわけです',
                      'Karena ada slip paket, pantas saja tadi rumah sedang kosong (kesimpulan).',
                      'Since there is a missed-delivery slip, that explains why nobody was home.', 'wake-da')
    CONTRAST_NAI = L('{kanarazu}{kaita-kobe}ので、{bangou-kobe}を{machigaeru-v}はずがありません',
                     'Karena sudah pasti saya tulis, tidak mungkin nomor kamarnya keliru.',
                     'Since I definitely wrote it, there is no way the room number is wrong.', 'hazu-ga-nai')
    OMOU_WAKE = L('{futsuu}に{omou-v}ほど{kantan-na}なわけではありません',
                  'Bukan berarti semudah yang biasa dipikirkan.',
                  'It is not as simple as one might normally think.', 'wake-da')

    # --- Langkah 4: Praktik mengambil paket di kantor pos Kobe ---
    POST_1 = L('{posuto}に{fuzaihyou}がありました、{post-office}に{luggage}が{aru-plain}はずです',
               'Ada slip paket di kotak pos; seharusnya paketnya ada di kantor pos.',
               'There was a slip in the mailbox; the parcel should be at the post office.', 'hazu-da')
    POST_2 = L('{hyouji}の{bangou-kobe}を{machigaeta}ので、{douride}{konai-kobe}わけです',
               'Karena salah tulis nomor kamar di labelnya, pantas saja paketnya tidak datang.',
               'Because the room number on the label was mistaken, no wonder it did not come.', 'wake-da')
    POST_3 = L('{betsuni}{haitatsu}が{okureta}わけではありません',
               'Bukan berarti pengantarannya terlambat kok.',
               'It does not mean the delivery was delayed.', 'wake-da')

    groups = {
        'mail': ['fuzaihyou', 'posuto', 'haitatsu', 'henji', 'bangou-kobe'],
        'logic': ['tashika-adv', 'douride', 'betsuni', 'kanarazu', 'igai-na'],
        'check': ['hyouji', 'futsuu', 'okureru-v', 'tsukurikata', 'omou-v'],
        'forms-a': ['todoku-kobe', 'todoita', 'todokanai', 'okureta', 'machigaeta'],
        'forms-b': ['machigaenai', 'iru-plain', 'konai-kobe', 'kantan-na', 'kirai-na', 'kaita-kobe'],
    }

    steps = [
        step(
            'one',
            'Seharusnya hari ini sampai',
            'It should arrive today',
            [
                {'words': [*groups['mail'], 'tashika-adv', 'kanarazu', 'hyouji', 'okureru-v', 'todoku-kobe', 'todoita', 'kaita-kobe']},
                p.pattern(
                    'hazu-da',
                    'Pakai はずです sesudah bentuk biasa (atau Nの) untuk hal yang seharusnya pasti terjadi berdasarkan jadwal atau bukti: きょうにもつがとどくはずです.',
                    'Use はずです after a plain form (or Nの) for what should logically happen based on a schedule or evidence: きょうにもつがとどくはずです.',
                    NIMOTSU_HAZU,
                    POSUTO_HAZU,
                ),
                {'carrier': '荷'},
                {'carrier': '遅'},
                {'carrier': '違'},
            ],
            [
                understand('s1-listen-nimotsu', 'listen', [NIMOTSU_HAZU], [POSUTO_HAZU], [TASHIKA_HAZU]),
                understand('s1-read-henji', 'read', [HENJI_HAZU], [YUBIN_HAZU], [HYOUJI_HAZU]),
                p.carrier_q('s1-carrier-nimotsu', 'luggage', ['luggage', 'fuzaihyou', 'haitatsu']),
                p.carrier_q('s1-carrier-okureru', 'okureru-v', ['okureru-v', 'machigaeru-v', 'todoku-kobe']),
                p.carrier_q('s1-carrier-machigaeru', 'machigaeru-v', ['machigaeru-v', 'okureru-v', 'kanarazu']),
                p.write(
                    's1-write-nimotsu',
                    'hazu-da',
                    '{today}{luggage}が{todoku-kobe}はずです',
                    'Katakan bahwa seharusnya hari ini paket barang bawaannya sampai.',
                    'Say that the parcel should arrive today.',
                ),
                p.write(
                    's1-write-posuto',
                    'hazu-da',
                    '{posuto}に{fuzaihyou}が{aru-plain}はずです',
                    'Katakan bahwa seharusnya ada slip pemberitahuan paket di kotak pos.',
                    'Say that there should be a missed delivery notice in the mailbox.',
                ),
                match('s1-match-mail', groups['mail']),
            ],
        ),
        step(
            'two',
            'Tidak mungkin & bukan berarti',
            'No way & it does not mean',
            [
                {'words': ['douride', 'betsuni', 'igai-na', 'futsuu', 'tsukurikata', 'omou-v', 'todokanai', 'okureta', 'machigaeta', 'machigaenai', 'iru-plain', 'konai-kobe', 'kantan-na', 'kirai-na']},
                p.pattern(
                    'hazu-ga-nai',
                    'Pakai はずがありません untuk menyatakan hal yang mustahil secara logis: ふつうははいたつがおくれるはずがありません.',
                    'Use はずがありません to state that something is logically impossible: ふつうははいたつがおくれるはずがありません.',
                    OKURERU_NAI,
                    FRIEND_IRU_NAI,
                ),
                p.pattern(
                    'wake-da',
                    'Pakai わけです untuk kesimpulan "pantas saja", dan わけではありません untuk meluruskan salah paham ("bukan berarti ~"): べつにきらいなわけではありません.',
                    'Use わけです for a natural conclusion ("no wonder"), and わけではありません to clarify ("it does not mean ~"): べつにきらいなわけではありません.',
                    DOURIDE_WAKE,
                    BETSUNI_WAKE,
                ),
                {'carrier': '必'},
                {'carrier': '思'},
                {'carrier': '方'},
            ],
            [
                understand('s2-listen-nai', 'listen', [OKURERU_NAI], [FRIEND_IRU_NAI], [MACHIGAE_NAI]),
                understand('s2-read-wake', 'read', [DOURIDE_WAKE], [BETSUNI_WAKE], [WASURE_WAKE]),
                p.carrier_q('s2-carrier-kanarazu', 'kanarazu', ['kanarazu', 'tashika-adv', 'futsuu']),
                p.carrier_q('s2-carrier-omou', 'omou-v', ['omou-v', 'okureru-v', 'machigaeru-v']),
                p.carrier_q('s2-carrier-kata', 'tsukurikata', ['tsukurikata', 'hyouji', 'fuzaihyou']),
                p.write(
                    's2-write-nai',
                    'hazu-ga-nai',
                    '{futsuu}は{haitatsu}が{okureru-v}はずがありません',
                    'Katakan bahwa biasanya tidak mungkin pengantarannya terlambat.',
                    'Say that normally there is no way the delivery would be late.',
                ),
                p.write(
                    's2-write-betsuni',
                    'wake-da',
                    '{betsuni}{kirai-na}なわけではありません',
                    'Luruskan salah paham: katakan bahwa bukan berarti kamu tidak suka.',
                    'Clear up a misunderstanding: say it does not mean you dislike it.',
                ),
                match('s2-match-logic', groups['logic']),
                match('s2-match-check', groups['check']),
            ],
        ),
        step(
            'three',
            'Kontras ekspektasi vs kesimpulan',
            'Expectation vs logical conclusion',
            [],
            [
                # Kontras eksplisit G9: はずだ (ekspektasi berdasar fakta) vs わけだ (kesimpulan "pantas saja") vs はずがない (mustahil)
                understand('s3-read-contrast-hazu', 'read', [CONTRAST_HAZU], [CONTRAST_WAKE], [CONTRAST_NAI]),
                understand('s3-listen-contrast-wake', 'listen', [CONTRAST_WAKE], [CONTRAST_HAZU], [IGAI_WAKE]),
                understand('s3-read-contrast-omou', 'read', [OMOU_WAKE], [BETSUNI_WAKE], [CONTRAST_NAI]),
                p.write(
                    's3-write-hazu',
                    'hazu-da',
                    '{luggage}は{today}{todoita}はずです',
                    'Katakan bahwa seharusnya paketnya hari ini sudah sampai.',
                    'Say that the parcel should have arrived today.',
                ),
                p.write(
                    's3-write-wake',
                    'wake-da',
                    '{bangou-kobe}を{machigaeta}ので、{douride}{todokanai}わけです',
                    'Simpulkan bahwa karena nomor kamar keliru, pantas saja paketnya tidak sampai.',
                    'Conclude that because the room number was wrong, no wonder it did not arrive.',
                ),
                match('s3-match-formsa', groups['forms-a']),
                match('s3-match-formsb', groups['forms-b']),
            ],
        ),
        step(
            'four',
            'Mengambil paket di kantor pos',
            'Picking up a parcel at the post office',
            [],
            [
                understand('s4-listen-post', 'listen', [POST_1, POST_2], [NIMOTSU_HAZU, WASURE_WAKE], [TASHIKA_HAZU, IGAI_WAKE]),
                understand('s4-read-post3', 'read', [POST_3], [BETSUNI_WAKE], [OKURERU_NAI]),
                p.write(
                    's4-write-post2',
                    'wake-da',
                    '{hyouji}の{bangou-kobe}を{machigaeta}ので、{douride}{konai-kobe}わけです',
                    'Jelaskan bahwa karena salah tulis nomor kamar di labelnya, pantas saja paketnya tidak datang.',
                    'Explain that because the room number on the label was mistaken, no wonder it did not come.',
                ),
                p.write(
                    's4-write-post3',
                    'wake-da',
                    '{betsuni}{haitatsu}が{okureta}わけではありません',
                    'Luruskan bahwa bukan berarti pengantarannya terlambat.',
                    'Clarify that it does not mean the delivery was delayed.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan paket & kepastian',
            'Parcel & deduction challenge',
            [],
            [
                p.write(
                    'palm-hazu',
                    'hazu-da',
                    '{friend}から{kanarazu}{henji}が{kuru-v}はずです',
                    'Katakan bahwa seharusnya pasti akan datang balasan dari teman.',
                    'Say that a reply should certainly come from your friend.',
                ),
                p.write(
                    'palm-hazunai',
                    'hazu-ga-nai',
                    '{rusu}なので、{room}に{iru-plain}はずがありません',
                    'Katakan karena sedang tidak di rumah, tidak mungkin dia ada di kamar.',
                    'Say that because they are away from home, there is no way they are in the room.',
                ),
                p.write(
                    'palm-wake',
                    'wake-da',
                    '{henji}が{okureta}が、{wasureta}わけではありません',
                    'Luruskan bahwa balasannya memang terlambat, tetapi bukan berarti lupa.',
                    'Clarify that the reply was late, but it does not mean you forgot.',
                ),
                understand('palm-listen', 'listen', [POST_1, POST_3], [HENJI_HAZU, BETSUNI_WAKE], [YUBIN_HAZU, DOURIDE_WAKE]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-hazu',
                    'hazu-da',
                    '{tashika-adv}{haitatsu}は{noon}に{kuru-v}はずです',
                    'Katakan bahwa kalau tidak salah, pengantarannya seharusnya datang siang hari.',
                    'Say that if you remember right, the delivery should come at noon.',
                ),
                p.write(
                    'rev-hazunai',
                    'hazu-ga-nai',
                    '{kanarazu}{kaita-kobe}ので、{bangou-kobe}を{machigaeru-v}はずがありません',
                    'Katakan karena sudah pasti kamu tulis, tidak mungkin nomor kamarnya keliru.',
                    'Say that because you definitely wrote it, there is no way the room number is wrong.',
                ),
                p.write(
                    'rev-wake',
                    'wake-da',
                    '{tsukurikata}は{igai-na}に{kantan-na}なわけです',
                    'Simpulkan bahwa cara membuatnya ternyata mudah di luar dugaan.',
                    'Conclude that how to make it is surprisingly simple.',
                ),
                understand('rev-listen', 'listen', [CONTRAST_HAZU, CONTRAST_WAKE], [POSUTO_HAZU, FRIEND_IRU_NAI], [HYOUJI_HAZU, POST_2]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw56():
    return _build()


if __name__ == '__main__':
    PAW56 = build_paw56()
    print(PAW56['id'], len(PAW56['words']), [c['char'] for c in PAW56['carriers']])
