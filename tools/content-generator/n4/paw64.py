"""Paw 64 (Kota 4 Kobe · Tahap 2 · Paket Salah Alamat): (〜はずだ / 〜はずがない / 〜しか〜ない).

Mengikuti `docs/arsip/Pemetaan_Kobe_N4_atum.md` (paw-56, kini paw-64) dan Tabel 3 `docs/Penyelarasan_Pola_N4_atum.md`:
- 3 pola tata bahasa: `hazu-da`, `hazu-ga-nai`, `shika-nai` (わけだ／わけではない ditunda ke N3).
- 6 kanji N4 baru: 荷 (荷物), 遅 (遅い), 違 (違う), 必 (必ず), 思 (思う), 方 (方).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        form('hazudesu', 'はずです', 'seharusnya, pasti (menurut dugaan)', 'should be, must be (I expect)'),
        n4_word('chigau-v', 'ちがう', 'berbeda, salah', 'to differ, to be wrong', '違う'),
        n4_word('tashika', 'たしか', 'kalau tidak salah', 'if I remember right'),
        n4_word('haitatsu', 'はいたつ', 'pengantaran', 'delivery', '配達'),
        n4_word('saihaitatsu', 'さいはいたつ', 'pengantaran ulang', 'redelivery', '再配達'),
        n4_word('fuzaihyou', 'ふざいひょう', 'kertas pemberitahuan tidak di rumah', 'missed delivery notice', '不在票'),
        n4_word('uketoru-v', 'うけとる', 'menerima', 'to receive', '受け取る'),
        form('hazuganai', 'はずがありません', 'tidak mungkin', 'there is no way'),
        n4_word('okureru-v', 'おくれる', 'terlambat', 'to be late', '遅れる'),
        n4_word('machigai', 'まちがい', 'kesalahan', 'mistake', '間違い'),
        n4_word('kakunin-suru', 'かくにんする', 'memeriksa ulang', 'to confirm', '確認する'),
        n4_word('atesaki', 'あてさき', 'alamat tujuan', 'delivery address', '宛先'),
        n4_word('sashidashinin', 'さしだしにん', 'pengirim', 'sender', '差出人'),
        n4_word('okurijou', 'おくりじょう', 'label pengiriman', 'shipping label', '送り状'),
        n4_word('nakami', 'なかみ', 'isi', 'contents', '中身'),
        form('shika-only', 'しか', 'hanya (dengan bentuk negatif)', 'only (with a negative)', new_sense=True),
        form('arimasen', 'ありません', 'tidak ada (benda)', 'there is not (things)'),
        form('imasen', 'いません', 'tidak ada (orang)', 'there is not (people)'),
        n4_word('kanrinin', 'かんりにん', 'pengelola gedung', 'building manager', '管理人'),
        n4_word('goushitsu', 'ごうしつ', 'nomor kamar', 'room number', '号室'),
        n4_word('hyousatsu', 'ひょうさつ', 'papan nama rumah', 'nameplate', '表札'),
        n4_word('mukai', 'むかい', 'seberang', 'across the way', '向かい'),
    ]

    p = N4Paw(
        64,
        text('Paket salah alamat', 'The wrong address'),
        words,
        [],
        {
            'hazu-da': {
                'title': 'V(kamus)はずだ',
                'reason': text(
                    'Pakai 〜はずです untuk dugaan yang punya alasan kuat.',
                    'Use 〜はずです for a guess you have good reason to believe.',
                ),
            },
            'hazu-ga-nai': {
                'title': 'V(kamus)はずがない',
                'reason': text(
                    'Pakai 〜はずがありません kalau menurutmu sesuatu tidak mungkin terjadi.',
                    'Use 〜はずがありません when you think something cannot be true.',
                ),
            },
            'shika-nai': {
                'title': 'Nしか〜ない',
                'reason': text(
                    'Pakai しか dengan bentuk negatif untuk bilang "hanya", dengan rasa kurang dari harapan.',
                    'Use しか with a negative to say "only", when it is less than expected.',
                ),
            },
        },
        prev='paw-63',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('荷', 'luggage', 'に'),
        p.make_carrier('思', 'think-v', 'おも', 'think-masu'),
        p.make_carrier('遅', 'slow-a', 'おそ', 'okureru-v'),
        p.make_carrier('違', 'chigau-v', 'ちが', 'machigai'),
        p.make_carrier('必', 'surely', 'かなら'),
        p.make_carrier('方', 'hou', 'ほう'),
    ]

    TODOKU_HAZU = L('{today}{luggage}が{todoku-v}{hazudesu}',
                    'Barangnya seharusnya sampai hari ini.',
                    'The package should arrive today.', 'hazu-da')
    SAIHAITATSU_HAZU = L('{saihaitatsu}は{tomorrow}{come-v}{hazudesu}',
                         'Pengantaran ulangnya seharusnya datang besok.',
                         'The redelivery should come tomorrow.', 'hazu-da')
    ATESAKI_HAZU = L('{atesaki}が{chigau-v}{hazudesu}',
                     'Alamat tujuannya pasti salah.',
                     'The address must be wrong.', 'hazu-da')
    KANRININ_HAZU = L('{kanrinin}は{today}{be-alive}{hazudesu}',
                      'Pengelola gedung seharusnya ada hari ini.',
                      'The building manager should be in today.', 'hazu-da')
    NIMOTSU_HAZU = L('{luggage}は{door}の{front}に{be-thing}{hazudesu}',
                     'Barangnya seharusnya ada di depan pintu.',
                     'The package should be in front of the door.', 'hazu-da')
    OMOU = L('{tashika}{atesaki}が{chigau-v}と{think-masu}',
             'Kalau tidak salah, menurut saya alamat tujuannya salah.',
             'If I remember right, I think the address is wrong.', 'hazu-da')

    OKURERU_NAI = L('{haitatsu}が{okureru-v}{hazuganai}',
                    'Tidak mungkin pengantarannya terlambat.',
                    'There is no way the delivery is late.', 'hazu-ga-nai')
    LUGGAGE_NAI = L('{luggage}が{chigau-v}{hazuganai}',
                    'Tidak mungkin barangnya salah.',
                    'There is no way it is the wrong package.', 'hazu-ga-nai')
    NAKAMI_NAI = L('{nakami}が{chigau-v}{hazuganai}',
                   'Tidak mungkin isinya berbeda.',
                   'There is no way the contents are different.', 'hazu-ga-nai')
    MACHIGAI_NAI = L('{machigai}が{be-thing}{hazuganai}',
                     'Tidak mungkin ada kesalahan.',
                     'There is no way there is a mistake.', 'hazu-ga-nai')
    OKURIJOU_NAI = L('{okurijou}の{juusho}が{chigau-v}{hazuganai}',
                     'Tidak mungkin alamat di label pengirimannya salah.',
                     'There is no way the address on the label is wrong.', 'hazu-ga-nai')

    HYOUSATSU_SHIKA = L('{hyousatsu}には{name}が{hitotsu}{shika-only}{arimasen}',
                        'Di papan nama hanya ada satu nama.',
                        'There is only one name on the nameplate.', 'shika-nai')
    NIMOTSU_SHIKA = L('{luggage}は{hitotsu}{shika-only}{arimasen}',
                      'Barangnya hanya ada satu.',
                      'There is only one package.', 'shika-nai')
    BOX_SHIKA = L('{box}が{hitotsu}{shika-only}{arimasen}',
                  'Hanya ada satu kotak.',
                  'There is only one box.', 'shika-nai')
    KANRININ_SHIKA = L('{kanrinin}{shika-only}{imasen}',
                       'Hanya ada pengelola gedung.',
                       'Only the building manager is here.', 'shika-nai')
    UKETORU_SHIKA = L('{uketoru-v}{person}は{hitori}{shika-only}{imasen}',
                      'Yang menerima hanya satu orang.',
                      'Only one person can receive it.', 'shika-nai')

    groups = {
        'hazu-g': ['hazudesu', 'tashika', 'chigau-v', 'atesaki'],
        'deliver': ['haitatsu', 'saihaitatsu', 'kanrinin', 'uketoru-v'],
        'nai-g': ['hazuganai', 'okureru-v', 'machigai', 'kakunin-suru'],
        'label': ['fuzaihyou', 'sashidashinin', 'okurijou', 'nakami'],
        'shika-g': ['shika-only', 'arimasen', 'imasen'],
        'building': ['goushitsu', 'hyousatsu', 'mukai'],
    }

    steps = [
        step(
            'one',
            'Pasti sampai',
            'It should come',
            [
                {'words': [*groups['hazu-g'], *groups['deliver']]},
                p.pattern(
                    'hazu-da',
                    'Pakai はずです untuk dugaan yang punya alasan: きょうにもつがとどくはずです.',
                    'Use はずです for a guess with a reason: きょうにもつがとどくはずです.',
                    TODOKU_HAZU,
                    NIMOTSU_HAZU,
                ),
                {'carrier': '荷'},
                {'carrier': '思'},
            ],
            [
                understand('s1-listen-todoku', 'listen', [TODOKU_HAZU], [SAIHAITATSU_HAZU], [ATESAKI_HAZU]),
                understand('s1-read-atesaki', 'read', [ATESAKI_HAZU], [NIMOTSU_HAZU], [KANRININ_HAZU]),
                p.carrier_q('s1-carrier-nimotsu', 'luggage', ['luggage', 'box', 'send-v']),
                p.carrier_q('s1-carrier-omou', 'think-v', ['think-v', 'send-v', 'todoku-v']),
                p.write(
                    's1-write-todoku',
                    'hazu-da',
                    '{today}{luggage}が{todoku-v}{hazudesu}',
                    'Katakan: “Barangnya seharusnya sampai hari ini.”',
                    'Say: “The package should arrive today.”',
                ),
                p.write(
                    's1-write-atesaki',
                    'hazu-da',
                    '{atesaki}が{chigau-v}{hazudesu}',
                    'Katakan: “Alamat tujuannya pasti salah.”',
                    'Say: “The address must be wrong.”',
                ),
                match('s1-match-hazu', groups['hazu-g']),
                match('s1-match-deliver', groups['deliver']),
                understand('s1-listen-saihaitatsu', 'listen', [SAIHAITATSU_HAZU], [KANRININ_HAZU], [OMOU]),
            ],
        ),
        step(
            'two',
            'Tidak mungkin',
            'No way',
            [
                {'words': [*groups['nai-g'], *groups['label']]},
                p.pattern(
                    'hazu-ga-nai',
                    'Pakai はずがありません kalau sesuatu tidak mungkin: はいたつがおくれるはずがありません.',
                    'Use はずがありません when something cannot be true: はいたつがおくれるはずがありません.',
                    OKURERU_NAI,
                    LUGGAGE_NAI,
                ),
                {'carrier': '遅'},
                {'carrier': '違'},
            ],
            [
                understand('s2-listen-okureru', 'listen', [OKURERU_NAI], [NAKAMI_NAI], [TODOKU_HAZU]),
                understand('s2-read-machigai', 'read', [MACHIGAI_NAI], [LUGGAGE_NAI], [OKURERU_NAI]),
                p.carrier_q('s2-carrier-osoi', 'slow-a', ['slow-a', 'okureru-v', 'chigau-v']),
                p.carrier_q('s2-carrier-chigau', 'chigau-v', ['chigau-v', 'same', 'slow-a']),
                p.write(
                    's2-write-nakami',
                    'hazu-ga-nai',
                    '{nakami}が{chigau-v}{hazuganai}',
                    'Katakan: “Tidak mungkin isinya berbeda.”',
                    'Say: “There is no way the contents are different.”',
                ),
                p.write(
                    's2-write-machigai',
                    'hazu-ga-nai',
                    '{machigai}が{be-thing}{hazuganai}',
                    'Katakan: “Tidak mungkin ada kesalahan.”',
                    'Say: “There is no way there is a mistake.”',
                ),
                match('s2-match-nai', groups['nai-g']),
                match('s2-match-label', groups['label']),
                understand('s2-listen-okurijou', 'listen', [OKURIJOU_NAI], [MACHIGAI_NAI], [SAIHAITATSU_HAZU]),
            ],
        ),
        step(
            'three',
            'Cuma satu',
            'Only one',
            [
                {'words': [*groups['shika-g'], *groups['building']]},
                p.pattern(
                    'shika-nai',
                    'Pakai しか dengan bentuk negatif untuk "hanya": はこがひとつしかありません.',
                    'Use しか with a negative for "only": はこがひとつしかありません.',
                    BOX_SHIKA,
                    NIMOTSU_SHIKA,
                ),
                {'carrier': '必'},
                {'carrier': '方'},
            ],
            [
                understand('s3-listen-box', 'listen', [BOX_SHIKA], [KANRININ_SHIKA], [NAKAMI_NAI]),
                understand('s3-read-hyousatsu', 'read', [HYOUSATSU_SHIKA], [NIMOTSU_SHIKA], [ATESAKI_HAZU]),
                p.carrier_q('s3-carrier-kanarazu', 'surely', ['surely', 'probably', 'tashika']),
                p.carrier_q('s3-carrier-hou', 'hou', ['hou', 'front', 'inside']),
                p.write(
                    's3-write-box',
                    'shika-nai',
                    '{box}が{hitotsu}{shika-only}{arimasen}',
                    'Katakan: “Hanya ada satu kotak.”',
                    'Say: “There is only one box.”',
                ),
                p.write(
                    's3-write-kanrinin',
                    'shika-nai',
                    '{kanrinin}{shika-only}{imasen}',
                    'Katakan: “Hanya ada pengelola gedung.”',
                    'Say: “Only the building manager is here.”',
                ),
                match('s3-match-shika', groups['shika-g']),
                match('s3-match-building', groups['building']),
                understand('s3-listen-uketoru', 'listen', [UKETORU_SHIKA], [HYOUSATSU_SHIKA], [OKURERU_NAI]),
            ],
        ),
        step(
            'four',
            'Paket siapa ini?',
            'Whose package is this?',
            [],
            [
                understand('s4-listen-atesaki', 'listen', [ATESAKI_HAZU, HYOUSATSU_SHIKA], [TODOKU_HAZU, BOX_SHIKA], [OKURERU_NAI, KANRININ_SHIKA]),
                understand('s4-read-okurijou', 'read', [OKURIJOU_NAI, KANRININ_HAZU], [NAKAMI_NAI, SAIHAITATSU_HAZU], [MACHIGAI_NAI, UKETORU_SHIKA]),
                match('s4-match-mix', ['atesaki', 'hyousatsu', 'shika-only', 'hazuganai']),
                understand('s4-read-omou', 'read', [OMOU], [KANRININ_HAZU], [UKETORU_SHIKA]),
                p.write(
                    's4-write-hyousatsu',
                    'shika-nai',
                    '{hyousatsu}には{name}が{hitotsu}{shika-only}{arimasen}',
                    'Katakan: “Di papan nama hanya ada satu nama.”',
                    'Say: “There is only one name on the nameplate.”',
                ),
                p.write(
                    's4-write-saihaitatsu',
                    'hazu-da',
                    '{saihaitatsu}は{tomorrow}{come-v}{hazudesu}',
                    'Katakan: “Pengantaran ulangnya seharusnya datang besok.”',
                    'Say: “The redelivery should come tomorrow.”',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan akhir',
            'Final challenge',
            [],
            [
                p.write(
                    'palm-hazu',
                    'hazu-da',
                    '{kanrinin}は{today}{be-alive}{hazudesu}',
                    'Katakan: “Pengelola gedung seharusnya ada hari ini.”',
                    'Say: “The building manager should be in today.”',
                ),
                p.write(
                    'palm-nai',
                    'hazu-ga-nai',
                    '{haitatsu}が{okureru-v}{hazuganai}',
                    'Katakan: “Tidak mungkin pengantarannya terlambat.”',
                    'Say: “There is no way the delivery is late.”',
                ),
                p.write(
                    'palm-shika',
                    'shika-nai',
                    '{box}が{hitotsu}{shika-only}{arimasen}',
                    'Katakan: “Hanya ada satu kotak.”',
                    'Say: “There is only one box.”',
                ),
                understand('palm-read', 'read', [OKURIJOU_NAI, UKETORU_SHIKA], [NAKAMI_NAI, BOX_SHIKA], [TODOKU_HAZU, OMOU]),
                understand('palm-listen', 'listen', [ATESAKI_HAZU, KANRININ_SHIKA], [SAIHAITATSU_HAZU, HYOUSATSU_SHIKA], [MACHIGAI_NAI, KANRININ_HAZU]),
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
                    '{atesaki}が{chigau-v}{hazudesu}',
                    'Katakan: “Alamat tujuannya pasti salah.”',
                    'Say: “The address must be wrong.”',
                ),
                p.write(
                    'rev-nai',
                    'hazu-ga-nai',
                    '{nakami}が{chigau-v}{hazuganai}',
                    'Katakan: “Tidak mungkin isinya berbeda.”',
                    'Say: “There is no way the contents are different.”',
                ),
                p.write(
                    'rev-shika',
                    'shika-nai',
                    '{kanrinin}{shika-only}{imasen}',
                    'Katakan: “Hanya ada pengelola gedung.”',
                    'Say: “Only the building manager is here.”',
                ),
                understand('rev-read-uketoru', 'read', [UKETORU_SHIKA], [HYOUSATSU_SHIKA], [OKURIJOU_NAI]),
                understand('rev-listen-omou', 'listen', [OMOU], [ATESAKI_HAZU], [MACHIGAI_NAI]),
                understand('rev-listen', 'listen', [TODOKU_HAZU, OKURERU_NAI], [SAIHAITATSU_HAZU, NAKAMI_NAI], [BOX_SHIKA, KANRININ_HAZU]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw64():
    """Bangun Paw 64 (Kota 4 Kobe · Tahap 2) secara bersih."""
    return _build()
