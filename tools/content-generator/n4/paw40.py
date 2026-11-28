"""Paw 40 (Kota 3 Okayama · Tahap 2 · Sambil dan Persiapan): Keadaan Barang & Persiapan (〜てある / 〜ておく / 〜てしまう).

Mengikuti blueprint `docs/Pemetaan_Okayama_N4_atum.md` (paw-40 ← k2-u4):
- 3 pola tata bahasa: `te-arimasu`, `te-okimasu`, `te-shimaimashita`.
- 6 kanji N4 baru: 開 (開ける), 閉 (閉める), 旅 (旅館), 館 (旅館), 置 (置く), 忘 (忘れる).
- 28 kosakata kunci blueprint (21 kata baru + 5 kata dasar N5 + 2 kata dari paw-37 yang dipakai ulang
  `wasureru-v`, `nakusu-v`, ditambah bentuk `-te` untuk templat kalimat).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        # --- Kosakata baru khusus paw-40 ---
        n4_word('akeru-v', 'あける', 'membuka (transitif)', 'to open (something)', '開ける'),
        n4_word('shimeru-v', 'しめる', 'menutup (transitif)', 'to close (something)', '閉める'),
        n4_word('ryokan', 'りょかん', 'penginapan tradisional Jepang', 'traditional Japanese inn', '旅館'),
        n4_word('oku-v', 'おく', 'meletakkan', 'to place, to put', '置く'),
        n4_word('kagi', 'かぎ', 'kunci', 'key', '鍵'),
        n4_word('denki', 'でんき', 'lampu, listrik', 'light, electricity', '電気'),
        n4_word('eakon', 'エアコン', 'AC (pendingin ruangan)', 'air conditioner'),
        n4_word('yoyaku', 'よやく', 'reservasi', 'reservation', '予約'),
        n4_word('junbi', 'じゅんび', 'persiapan', 'preparation', '準備'),
        n4_word('suutsukeesu', 'スーツケース', 'koper', 'suitcase'),
        n4_word('taoru', 'タオル', 'handuk', 'towel'),
        n4_word('futon', 'ふとん', 'futon (kasur lipat Jepang)', 'futon', '布団'),
        n4_word('katazukeru-v', 'かたづける', 'membereskan', 'to tidy up', '片付ける'),
        n4_word('naraberu-v', 'ならべる', 'menata, menyusun berjajar', 'to arrange, to line up', '並べる'),
        n4_word('shimau-v', 'しまう', 'menyimpan, membereskan', 'to put away'),
        n4_word('kowareru-v', 'こわれる', 'rusak', 'to break (intransitive)', '壊れる'),
        n4_word('otosu-v', 'おとす', 'menjatuhkan', 'to drop', '落とす'),
        n4_word('machigaeru-v', 'まちがえる', 'salah, keliru', 'to make a mistake', '間違える'),
        n4_word('zenbu', 'ぜんぶ', 'semuanya', 'all, everything', '全部'),
        n4_word('sonomama', 'そのまま', 'biarkan begitu saja', 'as it is'),
        n4_word('arakajime', 'あらかじめ', 'sebelumnya, terlebih dahulu', 'in advance'),
        # --- Bentuk -te untuk pola てあります / ておきます / てしまいました ---
        form('akete', 'あけて', 'membuka (bentuk -te)', 'open (-te)', '開けて'),
        form('shimete', 'しめて', 'menutup (bentuk -te)', 'close (-te)', '閉めて'),
        form('oite', 'おいて', 'meletakkan (bentuk -te)', 'put (-te)', '置いて'),
        form('narabete', 'ならべて', 'menata (bentuk -te)', 'arrange (-te)', '並べて'),
        form('katazukete', 'かたづけて', 'membereskan (bentuk -te)', 'tidy up (-te)', '片付けて'),
        form('yoyakushite', 'よやくして', 'memesan reservasi (bentuk -te)', 'reserve (-te)', '予約して'),
        form('katte', 'かって', 'membeli (bentuk -te)', 'buy (-te)', '買って'),
        form('shimatte', 'しまって', 'menyimpan (bentuk -te)', 'put away (-te)'),
        form('wasurete', 'わすれて', 'lupa (bentuk -te)', 'forget (-te)', '忘れて'),
        form('kowarete', 'こわれて', 'rusak (bentuk -te)', 'break (-te)', '壊れて'),
        form('otoshite', 'おとして', 'menjatuhkan (bentuk -te)', 'drop (-te)', '落として'),
        form('machigaete', 'まちがえて', 'keliru (bentuk -te)', 'mistake (-te)', '間違えて'),
        form('nakushite', 'なくして', 'kehilangan (bentuk -te)', 'lose (-te)', '無くして'),
        form('tabete', 'たべて', 'makan (bentuk -te)', 'eat (-te)', '食べて'),
    ]

    p = N4Paw(
        40,
        text('Keadaan barang & persiapan', 'State & preparation'),
        words,
        [],
        {
            'te-arimasu': {
                'title': 'NがV(transitif)てあります',
                'reason': text(
                    'Menyatakan keadaan benda yang sudah disengaja oleh seseorang (mis. jendela sudah dibuka, handuk sudah ditaruh).',
                    'Describes a state that someone deliberately prepared (e.g., the window has been opened, towels are set out).',
                ),
            },
            'te-okimasu': {
                'title': 'Vておきます',
                'reason': text(
                    'Melakukan sesuatu lebih dulu sebagai persiapan, atau membiarkan sesuatu tetap dalam keadaan tertentu.',
                    'Do something in advance as preparation, or leave something in a certain state.',
                ),
            },
            'te-shimaimashita': {
                'title': 'Vてしまいました',
                'reason': text(
                    'Mengungkapkan rasa menyesal karena sesuatu telanjur terjadi (lupa/rusak), atau menyatakan kegiatan selesai tuntas.',
                    'Expresses regret that something unfortunately happened (forgot/broke), or that something was finished completely.',
                ),
            },
        },
        prev='paw-39',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('開', 'akeru-v', 'あ'),
        p.make_carrier('閉', 'shimeru-v', 'し'),
        p.make_carrier('旅', 'ryokan', 'りょ'),
        p.make_carrier('館', 'ryokan', 'かん'),
        p.make_carrier('置', 'oku-v', 'お'),
        p.make_carrier('忘', 'wasureru-v', 'わす'),
    ]

    # --- Langkah 1: te-arimasu ---
    MADO_ARU = L('{window}が{akete}あります', 'Jendelanya sudah dibuka (sengaja).', 'The window has been left open.', 'te-arimasu')
    DOA_ARU = L('{door}が{shimete}あります', 'Pintunya sudah ditutup.', 'The door has been closed.', 'te-arimasu')
    TAORU_ARU = L('{room}に{taoru}が{oite}あります', 'Di kamar sudah ditaruh handuk.', 'Towels have been placed in the room.', 'te-arimasu')
    FUTON_ARU = L('{ryokan}に{futon}が{narabete}あります', 'Di ryokan futon-nya sudah ditata.', 'Futons have been laid out at the ryokan.', 'te-arimasu')
    RYOKAN_YOYAKU_ARU = L('{ryokan}は{yoyakushite}あります', 'Ryokan-nya sudah dipesan.', 'The ryokan has already been reserved.', 'te-arimasu')
    HEYA_KATAZUKETE = L('{room}が{katazukete}あります', 'Kamarnya sudah dibereskan.', 'The room has been tidied up.', 'te-arimasu')

    # --- Langkah 2: te-okimasu ---
    KIPPU_OKU = L('{arakajime}{ticket}を{katte}おきます', 'Saya beli tiket terlebih dahulu.', "I'll buy the ticket in advance.", 'te-okimasu')
    YOYAKU_OKU = L('{ryokan}を{yoyakushite}おきます', 'Saya pesan ryokan dulu sebagai persiapan.', "I'll reserve the ryokan in advance.", 'te-okimasu')
    HEYA_OKU = L('{junbi}の{room}を{katazukete}おきます', 'Saya bereskan kamar untuk persiapan.', "I'll tidy up the room to get ready.", 'te-okimasu')
    DENKI_OKU = L('{denki}と{eakon}は{sonomama}にしておきます', 'Lampu dan AC-nya saya biarkan begitu saja.', "I'll leave the lights and AC as they are.", 'te-okimasu')
    SUITCASE_OKU = L('{suutsukeesu}に{luggage}を{shimatte}おきます', 'Saya simpan barang bawaan di koper dulu.', "I'll pack the luggage into the suitcase ahead of time.", 'te-okimasu')
    TAORU_OKU = L('{taoru}をここに{oite}おきます', 'Saya taruh handuknya di sini dulu.', "I'll put the towels here in advance.", 'te-okimasu')

    # --- Langkah 3: te-shimaimashita ---
    KAGI_WASURETA = L('{kagi}を{wasurete}しまいました', 'Aduh, kunci saya ketinggalan.', 'Oh no, I left my key behind.', 'te-shimaimashita')
    EAKON_KOWARETA = L('{eakon}が{kowarete}しまいました', 'Yah, AC-nya rusak.', 'Oh no, the air conditioner broke.', 'te-shimaimashita')
    KIPPU_NAKUSHITA = L('{ticket}を{nakushite}しまいました', 'Yah, tiket saya hilang.', 'Oh no, I lost my ticket.', 'te-shimaimashita')
    SAIFU_OTOSHITA = L('{wallet}を{otoshite}しまいました', 'Aduh, dompet saya terjatuh.', 'Oh no, I dropped my wallet.', 'te-shimaimashita')
    MICHI_MACHIGAETA = L('{road}を{machigaete}しまいました', 'Yah, saya salah jalan.', 'Oh no, I took the wrong road.', 'te-shimaimashita')
    ZENBU_TABETA = L('{kibidango}を{zenbu}{tabete}しまいました', 'Saya sudah menghabiskan semua kibidango.', 'I finished eating all the kibidango.', 'te-shimaimashita')

    groups = {
        'inn': ['akeru-v', 'shimeru-v', 'ryokan', 'oku-v'],
        'room-it': ['kagi', 'denki', 'eakon', 'futon'],
        'prep': ['yoyaku', 'junbi', 'suutsukeesu', 'taoru', 'arakajime'],
        'arrange': ['katazukeru-v', 'naraberu-v', 'shimau-v', 'sonomama'],
        'oops': ['kowareru-v', 'otosu-v', 'machigaeru-v', 'zenbu'],
        'te-1': ['akete', 'shimete', 'oite', 'narabete', 'katazukete'],
        'te-2': ['yoyakushite', 'katte', 'shimatte', 'tabete'],
        'te-3': ['wasurete', 'kowarete', 'otoshite', 'machigaete', 'nakushite'],
    }

    steps = [
        step(
            'one',
            'Sudah dalam keadaan...',
            'Already set up',
            [
                {'words': [*groups['inn'], *groups['room-it'], *groups['te-1'], 'yoyakushite', 'taoru']},
                p.pattern(
                    'te-arimasu',
                    'Pakai NがV(transitif)てあります untuk keadaan benda yang sengaja sudah disiapkan: まどがあけてあります.',
                    'Use NがV(transitive)てあります for a state someone deliberately set up: まどがあけてあります.',
                    MADO_ARU,
                    TAORU_ARU,
                ),
                {'carrier': '開'},
                {'carrier': '閉'},
                {'carrier': '旅'},
            ],
            [
                understand('s1-listen-mado', 'listen', [MADO_ARU], [DOA_ARU], [HEYA_KATAZUKETE]),
                understand('s1-read-futon', 'read', [FUTON_ARU], [RYOKAN_YOYAKU_ARU], [MADO_ARU]),
                p.carrier_q('s1-carrier-akeru', 'akeru-v', ['akeru-v', 'shimeru-v', 'oku-v']),
                p.carrier_q('s1-carrier-shimeru', 'shimeru-v', ['shimeru-v', 'akeru-v', 'oku-v']),
                p.write(
                    's1-write-mado',
                    'te-arimasu',
                    '{window}が{akete}あります',
                    'Bilang jendelanya sudah dibuka (sengaja disiapkan).',
                    'Say the window has been left open.',
                ),
                p.write(
                    's1-write-futon',
                    'te-arimasu',
                    '{ryokan}に{futon}が{narabete}あります',
                    'Bilang di ryokan futon-nya sudah ditata.',
                    'Say futons have been arranged at the ryokan.',
                ),
                match('s1-match-inn', groups['inn']),
                match('s1-match-room', groups['room-it']),
                match('s1-match-te1', groups['te-1']),
            ],
        ),
        step(
            'two',
            'Siapkan dulu',
            'Prepare in advance',
            [
                {'words': ['yoyaku', 'junbi', 'suutsukeesu', 'arakajime', *groups['arrange'], 'katte', 'shimatte', 'tabete']},
                p.pattern(
                    'te-okimasu',
                    'Pakai Vておきます untuk melakukan persiapan lebih dulu sebelum acara/perjalanan: きっぷをかっておきます.',
                    'Use Vておきます to do something in advance to prepare: きっぷをかっておきます.',
                    KIPPU_OKU,
                    YOYAKU_OKU,
                ),
                {'carrier': '館'},
                {'carrier': '置'},
                {'carrier': '忘'},
            ],
            [
                understand('s2-listen-kippu', 'listen', [KIPPU_OKU], [YOYAKU_OKU], [TAORU_OKU]),
                understand('s2-read-denki', 'read', [DENKI_OKU], [SUITCASE_OKU], [HEYA_OKU]),
                p.carrier_q('s2-carrier-ryokan', 'ryokan', ['ryokan', 'futon', 'kagi']),
                p.carrier_q('s2-carrier-oku', 'oku-v', ['oku-v', 'katazukeru-v', 'naraberu-v']),
                p.carrier_q('s2-carrier-wasure', 'wasureru-v', ['wasureru-v', 'oku-v', 'shimau-v']),
                p.write(
                    's2-write-kippu',
                    'te-okimasu',
                    '{arakajime}{ticket}を{katte}おきます',
                    'Bilang kamu membeli tiket terlebih dahulu.',
                    "Say you'll buy the ticket in advance.",
                ),
                p.write(
                    's2-write-yoyaku',
                    'te-okimasu',
                    '{ryokan}を{yoyakushite}おきます',
                    'Bilang kamu memesan ryokan dulu sebagai persiapan.',
                    "Say you'll reserve the ryokan in advance.",
                ),
                match('s2-match-prep', groups['prep']),
                match('s2-match-arrange', groups['arrange']),
                match('s2-match-te2', groups['te-2']),
            ],
        ),
        step(
            'three',
            'Yah, telanjur...',
            'Oops, ended up...',
            [
                {'words': [*groups['oops'], *groups['te-3']]},
                p.pattern(
                    'te-shimaimashita',
                    'Pakai Vてしまいました saat menyesal sesuatu telanjur terjadi, atau saat sesuatu selesai tuntas.',
                    'Use Vてしまいました to show regret that something happened, or to say something was finished completely.',
                    KAGI_WASURETA,
                    ZENBU_TABETA,
                ),
            ],
            [
                understand('s3-listen-kagi', 'listen', [KAGI_WASURETA], [EAKON_KOWARETA], [KIPPU_NAKUSHITA]),
                understand('s3-read-michi', 'read', [MICHI_MACHIGAETA], [SAIFU_OTOSHITA], [ZENBU_TABETA]),
                p.write(
                    's3-write-kagi',
                    'te-shimaimashita',
                    '{kagi}を{wasurete}しまいました',
                    'Bilang dengan menyesal bahwa kuncimu ketinggalan.',
                    'Say with regret that you left your key behind.',
                ),
                p.write(
                    's3-write-zenbu',
                    'te-shimaimashita',
                    '{kibidango}を{zenbu}{tabete}しまいました',
                    'Bilang kamu sudah menghabiskan semua kibidango.',
                    'Say you ate up all the kibidango.',
                ),
                match('s3-match-oops', groups['oops']),
                match('s3-match-te3', groups['te-3']),
            ],
        ),
        step(
            'four',
            'Malam persiapan di kamar',
            'Getting ready for a guest',
            [],
            [
                understand('s4-listen-guest1', 'listen', [RYOKAN_YOYAKU_ARU, TAORU_ARU], [MADO_ARU, DOA_ARU], [KIPPU_OKU, KAGI_WASURETA]),
                understand('s4-read-guest2', 'read', [SUITCASE_OKU, KIPPU_NAKUSHITA], [DENKI_OKU, EAKON_KOWARETA], [HEYA_OKU, SAIFU_OTOSHITA]),
                p.write(
                    's4-write-taoru',
                    'te-arimasu',
                    '{room}に{taoru}が{oite}あります',
                    'Beri tahu tamu bahwa di kamar sudah ditaruh handuk.',
                    'Let the guest know towels have been placed in the room.',
                ),
                p.write(
                    's4-write-eakon',
                    'te-shimaimashita',
                    '{eakon}が{kowarete}しまいました',
                    'Laporkan dengan menyesal bahwa AC-nya rusak.',
                    'Report with regret that the air conditioner broke.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan Persiapan Ryokan',
            'Ryokan preparation challenge',
            [],
            [
                p.write(
                    'palm-te-aru',
                    'te-arimasu',
                    '{door}が{shimete}あります',
                    'Bilang pintunya sudah ditutup.',
                    'Say the door has been closed.',
                ),
                p.write(
                    'palm-te-oku',
                    'te-okimasu',
                    '{suutsukeesu}に{luggage}を{shimatte}おきます',
                    'Bilang kamu menyimpan barang bawaan di koper dulu.',
                    "Say you'll put the luggage into the suitcase ahead of time.",
                ),
                p.write(
                    'palm-te-shimau',
                    'te-shimaimashita',
                    '{road}を{machigaete}しまいました',
                    'Bilang dengan menyesal bahwa kamu salah jalan.',
                    'Say with regret that you took the wrong road.',
                ),
                understand('palm-listen', 'listen', [RYOKAN_YOYAKU_ARU, KAGI_WASURETA], [TAORU_ARU, EAKON_KOWARETA], [KIPPU_OKU, ZENBU_TABETA]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-te-aru',
                    'te-arimasu',
                    '{room}が{katazukete}あります',
                    'Bilang kamarnya sudah dibereskan.',
                    'Say the room has been tidied up.',
                ),
                p.write(
                    'rev-te-oku',
                    'te-okimasu',
                    '{denki}と{eakon}は{sonomama}にしておきます',
                    'Bilang lampu dan AC-nya kamu biarkan begitu saja.',
                    "Say you'll leave the lights and AC as they are.",
                ),
                p.write(
                    'rev-te-shimau',
                    'te-shimaimashita',
                    '{wallet}を{otoshite}しまいました',
                    'Bilang dengan menyesal bahwa dompetmu terjatuh.',
                    'Say with regret that you dropped your wallet.',
                ),
                understand('rev-listen', 'listen', [TAORU_ARU, KAGI_WASURETA], [MADO_ARU, MICHI_MACHIGAETA], [YOYAKU_OKU, ZENBU_TABETA]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw40():
    return _build()


PAW40 = build_paw40()
