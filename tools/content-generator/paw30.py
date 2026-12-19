import paw29  # noqa: F401  kata Paw 29 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings, new_sense=False):
    return {**word(key, jp, id, en, *spellings, new_sense=new_sense), 'form': True}


WORDS = [
    word('experience', 'けいけん', 'pengalaman', 'experience', '経験'),
    word('mt-fuji', 'ふじさん', 'Gunung Fuji', 'Mount Fuji', '富士山'),
    word('kimono', 'きもの', 'kimono', 'kimono', '着物'),
    word('onsen', 'おんせん', 'pemandian air panas, onsen', 'hot spring', '温泉'),
    word('festival', 'おまつり', 'festival', 'festival', 'お祭り'),
    word('fireworks', 'はなび', 'kembang api', 'fireworks', '花火'),
    word('temple', 'おてら', 'kuil Buddha', 'Buddhist temple', 'お寺'),
    word('castle', 'おしろ', 'kastel, istana', 'castle', 'お城'),
    word('peace-park', 'へいわこうえん', 'Taman Perdamaian', 'Peace Park', '平和公園'),
    word('once-t', 'いちど', 'satu kali, sekali', 'once', '一度'),
    word('many-times', 'なんかいも', 'berkali-kali', 'many times', '何回も'),
    word('toki', 'とき', 'saat, ketika', 'when, at the time', '時', new_sense=True),
    word('line-up', 'ならぶ', 'mengantre, berbaris', 'to line up', '並ぶ'),
    word('naru-v', 'なる', 'menjadi', 'to become'),
    form('naru-masu', 'なります', 'menjadi (sopan)', 'become (polite)'),
    form('naru-mashita', 'なりました', 'telah menjadi (sopan)', 'became (polite)'),
    form('go-ta', 'いった', 'pergi (bentuk た)', 'went (た-form)', '行った'),
    form('eat-ta', 'たべた', 'makan (bentuk た)', 'ate (た-form)', '食べた'),
    form('see-ta', 'みた', 'melihat (bentuk た)', 'saw (た-form)', '見た'),
    form('climb-ta', 'のぼった', 'mendaki (bentuk た)', 'climbed (た-form)', '登った'),
    form('wear-ta', 'きた', 'memakai baju (bentuk た)', 'wore (た-form)', '着た', new_sense=True),
    form('enter-ta', 'はいった', 'masuk (bentuk た)', 'entered (た-form)', '入った'),
    form('make-ta', 'つくった', 'membuat (bentuk た)', 'made (た-form)', '作った'),
    form('read-ta', 'よんだ', 'membaca (bentuk た)', 'read (た-form)', '読んだ'),
    form('go-te-kara', 'いってから', 'setelah pergi', 'after going', '行ってから'),
    form('eat-te-kara', 'たべてから', 'setelah makan', 'after eating', '食べてから'),
    form('return-te-kara', 'かえってから', 'setelah pulang', 'after returning', '帰ってから'),
    form('wash-te-kara', 'あらってから', 'setelah mencuci', 'after washing', '洗ってから'),
    form('warm-ku', 'あたたかく', 'menjadi hangat (bentuk く)', 'warm (く-form)', '暖かく'),
    form('cold-ku', 'さむく', 'menjadi dingin (bentuk く)', 'cold (く-form)', '寒く'),
    form('skilled-ni', 'じょうずに', 'menjadi mahir (dengan に)', 'skilled (with に)', '上手に'),
]

P = Paw(30, text('Ceritakan pengalaman, urutan, dan perubahan', 'Share experiences, sequences, and changes'), WORDS, [], {
    'ta-koto': {'title': 'Vたことがあります',
                'reason': text('Untuk menceritakan pengalaman ("pernah ..."): bentuk Vた + ことがあります; tidak pernah: ありません.',
                               'To talk about past experiences ("have done ..."): Vた-form + ことがあります; never: ありません.')},
    'te-kara': {'title': 'V1てから、V2',
                'reason': text('Untuk urutan "setelah melakukan V1, lalu V2": V1て + から、V2.',
                               'For "after doing V1, do V2": V1て + から、V2.')},
    'ni-naru': {'title': 'いAくなります・なA/Nになります',
                'reason': text('Untuk perubahan keadaan ("menjadi ..."): sifat い ganti い jadi くなります; sifat な/kata benda tambah になります.',
                               'For changes ("become ..."): い-adj changes い to くなります; な-adj/noun adds になります.')},
}, prev='paw-29')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    {**carrier('空', 'sky', 'そら'),
     'example': {'jp': '空', 'kana': 'そら', 'meaning': text('langit', 'sky')}},
]

EXP_MIYAJIMA = L('{miyajima}へ{go-ta}{koto}が{aru-masu}', 'Saya pernah pergi ke Miyajima.',
                 'I have been to Miyajima.', 'ta-koto')
EXP_MT_FUJI = L('{mt-fuji}に{climb-ta}{koto}が{aru-masu}か', 'Apakah kamu pernah mendaki Gunung Fuji?',
                'Have you ever climbed Mount Fuji?', 'ta-koto')
YES_ONCE = L('{yes}、{once-t}{aru-masu}', 'Ya, pernah sekali.', 'Yes, once.', 'ta-koto')
NO_NEVER = L('{no}、{once-t}もありません', 'Tidak, belum pernah sekali pun.', 'No, not even once.', 'ta-koto')
EXP_KIMONO = L('{kimono}を{wear-ta}{koto}が{aru-masu}', 'Saya pernah memakai kimono.',
               'I have worn a kimono.', 'ta-koto')
EXP_ONSEN = L('{onsen}に{enter-ta}{koto}が{aru-masu}', 'Saya pernah berendam di onsen.',
              'I have been to a hot spring.', 'ta-koto')
EXP_FIREWORKS = L('{festival}で{fireworks}を{see-ta}{koto}が{aru-masu}', 'Saya pernah melihat kembang api di festival.',
                  'I have seen fireworks at a festival.', 'ta-koto')
EXP_OKONOMI_MAKE = L('{okonomiyaki}を{make-ta}{koto}が{aru-masu}', 'Saya pernah membuat okonomiyaki.',
                     'I have made okonomiyaki before.', 'ta-koto')
EXP_OKONOMI_EAT = L('{many-times}{okonomiyaki}を{eat-ta}{koto}が{aru-masu}',
                    'Saya sudah berkali-kali makan okonomiyaki.',
                    'I have eaten okonomiyaki many times.', 'ta-koto')
EXP_MANGA = L('{this-n}{manga}を{read-ta}{koto}が{aru-masu}', 'Saya pernah membaca manga ini.',
              'I have read this manga before.', 'ta-koto')
EXP_CASTLE = L('{castle}へ{go-ta}{koto}が{aru-masu}', 'Saya pernah pergi ke kastel.',
               'I have been to a castle.', 'ta-koto')
EXP_TEMPLE = L('{temple}へ{go-ta}{koto}が{aru-masu}', 'Saya pernah pergi ke kuil Buddha.',
               'I have been to a Buddhist temple.', 'ta-koto')
EXP_PEACE_PARK = L('{peace-park}へ{go-ta}{koto}が{aru-masu}', 'Saya pernah pergi ke Taman Perdamaian.',
                   'I have been to Peace Park.', 'ta-koto')
EXP_RAMEN = L('{ramen}を{eat-ta}{koto}が{aru-masu}', 'Saya pernah makan ramen.',
              'I have eaten ramen before.', 'ta-koto')
GOOD_EXP = L('{hiroshima}の{travel}は{good}{experience}でした', 'Wisata ke Hiroshima adalah pengalaman yang bagus.',
             'The Hiroshima trip was a good experience.', None)

AFTER_WASH = L('{wash-te-kara}、{breakfast}を{eat-masu}', 'Setelah mencuci, saya sarapan.',
               'After washing, I eat breakfast.', 'te-kara')
AFTER_EAT = L('{dinner}を{eat-te-kara}、{medicine}を{drink-masu}', 'Setelah makan malam, saya minum obat.',
              'After eating dinner, I take medicine.', 'te-kara')
AFTER_RETURN = L('{house}へ{return-te-kara}、{homework}をします', 'Setelah pulang ke rumah, saya mengerjakan PR.',
                 'After returning home, I do homework.', 'te-kara')
AFTER_PEACE = L('{peace-park}へ{go-te-kara}、{castle}を{watch-masu}',
                'Setelah pergi ke Taman Perdamaian, saya melihat kastel.',
                'After going to Peace Park, I visit the castle.', 'te-kara')
AFTER_RETURN_EAT = L('{house}へ{return-te-kara}、{dinner}を{eat-masu}',
                     'Setelah pulang ke rumah, saya makan malam.',
                     'After returning home, I eat dinner.', 'te-kara')
AFTER_PEACE_EAT = L('{peace-park}へ{go-te-kara}、{dinner}を{eat-masu}',
                    'Setelah pergi ke Taman Perdamaian, saya makan malam.',
                    'After going to Peace Park, I eat dinner.', 'te-kara')
AFTER_EAT_HW = L('{dinner}を{eat-te-kara}、{homework}をします',
                 'Setelah makan malam, saya mengerjakan PR.',
                 'After eating dinner, I do homework.', 'te-kara')
TEMPLE_LINE = L('{temple}の{toki}、{front}に{line-up}', 'Saat di kuil Buddha, mengantre di depan.',
                'When at the Buddhist temple, line up in front.', None)

BECOME_WARM = L('{spring}は{warm-ku}{naru-masu}', 'Pada musim semi cuaca menjadi hangat.',
                'In spring it becomes warm.', 'ni-naru')
BECOME_COLD = L('{sky}が{dark-a}です。{cold-ku}{naru-mashita}', 'Langitnya gelap. Cuaca sudah menjadi dingin.',
                'The sky is dark. It became cold.', 'ni-naru')
BECOME_SKILLED = L('{japanese-lang}が{skilled-ni}{naru-mashita}', 'Bahasa Jepangmu jadi makin mahir.',
                   'Your Japanese has gotten really good.', 'ni-naru')
BECOME_TEACHER = L('{friend}は{teacher}に{naru-mashita}', 'Teman saya telah menjadi guru.',
                   'My friend became a teacher.', 'ni-naru')
BECOME_NIGHT = L('{already}{night}に{naru-mashita}', 'Sudah menjadi malam.',
                 'It has already become night.', 'ni-naru')
BECOME_WINTER_COLD = L('{winter}は{cold-ku}{naru-masu}', 'Pada musim dingin cuaca menjadi dingin.',
                       'In winter it becomes cold.', 'ni-naru')
BECOME_PLAIN = L('{autumn}は{cool}です。{cold-ku}{naru-v}', 'Musim gugur sejuk. Lalu menjadi dingin.',
                 'Autumn is cool. It gets cold.', 'ni-naru')

GROUPS = {
    'culture': ['experience', 'mt-fuji', 'kimono', 'onsen'],
    'places': ['festival', 'fireworks', 'temple', 'castle', 'peace-park'],
    'freq': ['once-t', 'many-times', 'toki', 'line-up'],
    'ta1': ['go-ta', 'eat-ta', 'see-ta', 'climb-ta'],
    'ta2': ['wear-ta', 'enter-ta', 'make-ta', 'read-ta'],
    'tekara': ['go-te-kara', 'eat-te-kara', 'return-te-kara', 'wash-te-kara'],
    'change': ['naru-v', 'naru-masu', 'naru-mashita', 'warm-ku', 'cold-ku', 'skilled-ni'],
}

PAW30 = P.build([
    step('one', 'Ceritakan pengalaman (Vたことがあります)', 'Share experiences (Vたことがあります)', [
        {'words': [*GROUPS['culture'], *GROUPS['places'], *GROUPS['ta1'], *GROUPS['ta2'], 'once-t', 'many-times']},
        P.pattern('ta-koto', 'Bentuk Vた + ことがあります artinya pernah melakukan; negatifnya ありません.',
                  'Vた-form + ことがあります means have done before; negative is ありません.', EXP_MIYAJIMA, EXP_KIMONO),
        {'carrier': '空'},
    ], [
        understand('exp-listen', 'listen', [EXP_MT_FUJI, YES_ONCE], [EXP_MT_FUJI, NO_NEVER], [EXP_MIYAJIMA]),
        understand('exp-read', 'read', [EXP_ONSEN], [EXP_FIREWORKS], [EXP_OKONOMI_MAKE]),
        understand('exp-more', 'read', [EXP_OKONOMI_EAT], [EXP_MANGA], [GOOD_EXP]),
        understand('exp-read-2', 'read', [EXP_MT_FUJI, NO_NEVER],
                   [EXP_MT_FUJI, YES_ONCE], [EXP_ONSEN, NO_NEVER]),
        understand('exp-read-3', 'read', [EXP_FIREWORKS, EXP_OKONOMI_MAKE],
                   [EXP_FIREWORKS, EXP_KIMONO], [EXP_MIYAJIMA, EXP_OKONOMI_MAKE]),
        understand('exp-read-4', 'read', [EXP_CASTLE, EXP_TEMPLE],
                   [EXP_CASTLE, EXP_MIYAJIMA], [EXP_ONSEN, EXP_TEMPLE]),
        understand('exp-read-5', 'read', [EXP_PEACE_PARK, EXP_RAMEN],
                   [EXP_PEACE_PARK, EXP_MANGA], [EXP_KIMONO, EXP_RAMEN]),
        P.carrier('carrier-sora', 'sky', ['sky', 'mountain', 'sea']),
        P.write('exp-miyajima-guided', 'ta-koto', [f'[{{self}}は]{{miyajima}}{p}{{go-ta}}{{koto}}が{{aru-masu}}' for p in ('へ', 'に')],
                'Bilang: “Saya pernah pergi ke Miyajima.”', 'Say: “I have been to Miyajima.”'),
        P.write('exp-kimono-guided', 'ta-koto', '{kimono}を{wear-ta}{koto}が{aru-masu}',
                'Bilang: “Saya pernah memakai kimono.”', 'Say: “I have worn a kimono.”'),
        match('culture-words', GROUPS['culture']),
        match('places-words', GROUPS['places']),
        match('ta1-words', GROUPS['ta1']),
        match('ta2-words', GROUPS['ta2']),
    ]),
    step('two', 'Urutan "setelah ..." (Vてから)', 'Sequence "after ..." (Vてから)', [
        {'words': [*GROUPS['tekara'], 'toki', 'line-up']},
        P.pattern('te-kara', 'V1て + から、V2 artinya setelah melakukan V1, lalu V2.',
                  'V1て + から、V2 means after doing V1, then V2.', AFTER_EAT, AFTER_RETURN),
    ], [
        understand('tekara-listen', 'listen', [AFTER_EAT], [AFTER_RETURN], [AFTER_WASH]),
        understand('tekara-read', 'read', [AFTER_PEACE], [TEMPLE_LINE], [AFTER_WASH]),
        understand('tekara-read-2', 'read', [AFTER_RETURN_EAT], [AFTER_RETURN], [AFTER_EAT]),
        understand('tekara-read-3', 'read', [AFTER_PEACE_EAT], [AFTER_PEACE], [AFTER_EAT]),
        understand('tekara-read-4', 'read', [AFTER_EAT_HW], [AFTER_EAT], [AFTER_RETURN]),
        P.write('tekara-eat-guided', 'te-kara', '{dinner}を{eat-te-kara}{medicine}を{drink-masu}',
                'Bilang: “Setelah makan malam, saya minum obat.”', 'Say: “After eating dinner, I take medicine.”'),
        P.write('tekara-return-guided', 'te-kara', [f'[{{self}}は]{{house}}{p}{{return-te-kara}}{{homework}}をします' for p in ('へ', 'に')],
                'Bilang: “Setelah pulang ke rumah, saya mengerjakan PR.”', 'Say: “After returning home, I do homework.”'),
        match('freq-words', GROUPS['freq']),
        match('tekara-words', GROUPS['tekara']),
    ]),
    step('three', 'Ceritakan perubahan (くなります・になります)', 'Talk about changes (くなります・になります)', [
        {'words': list(GROUPS['change'])},
        P.pattern('ni-naru', 'Sifat い ganti い jadi くなります; sifat な/kata benda tambah になります.',
                  'い-adj changes い to くなります; な-adj/noun adds になります.', BECOME_WARM, BECOME_SKILLED),
    ], [
        understand('naru-listen', 'listen', [BECOME_WARM], [BECOME_SKILLED], [BECOME_TEACHER]),
        understand('naru-read', 'read', [BECOME_COLD], [BECOME_NIGHT], [BECOME_PLAIN]),
        understand('naru-read-2', 'read', [BECOME_WINTER_COLD, BECOME_NIGHT],
                   [BECOME_WINTER_COLD, BECOME_WARM], [BECOME_TEACHER, BECOME_NIGHT]),
        P.write('naru-warm-guided', 'ni-naru', '{spring}は{warm-ku}{naru-masu}',
                'Bilang: “Pada musim semi cuaca menjadi hangat.”', 'Say: “In spring it becomes warm.”'),
        P.write('naru-skilled-guided', 'ni-naru', '{japanese-lang}が{skilled-ni}{naru-mashita}',
                'Bilang: “Bahasa Jepangnya jadi makin mahir.”', 'Say: “Their Japanese has gotten really good.”'),
        match('change1-words', ['naru-v', 'naru-masu', 'naru-mashita']),
        match('change2-words', ['warm-ku', 'cold-ku', 'skilled-ni']),
    ]),
    step('four', 'Malam terakhir jalan-jalan di Hiroshima', 'Last evening strolling in Hiroshima', [], [
        understand('mix-listen', 'listen', [EXP_MT_FUJI, NO_NEVER], [EXP_MT_FUJI, YES_ONCE], [AFTER_PEACE]),
        understand('mix-read', 'read', [EXP_FIREWORKS], [BECOME_TEACHER], [GOOD_EXP]),
        P.write('exp-transfer', 'ta-koto', '{onsen}に{enter-ta}{koto}が{aru-masu}',
                'Bilang: “Saya pernah berendam di onsen.”', 'Say: “I have been to a hot spring.”'),
        P.write('tekara-transfer', 'te-kara', [f'[{{self}}は]{{peace-park}}{p}{{go-te-kara}}{{castle}}を{{watch-masu}}' for p in ('へ', 'に')],
                'Bilang: “Setelah pergi ke Taman Perdamaian, saya melihat kastel.”',
                'Say: “After going to Peace Park, I visit the castle.”'),
        P.write('naru-transfer', 'ni-naru', '{friend}は{teacher}に{naru-mashita}',
                'Bilang: “Teman saya telah menjadi guru.”', 'Say: “My friend became a teacher.”'),
    ]),
    step('palm', 'Ceritakan pengalaman, urutan, dan perubahan', 'Share experiences, sequences, and changes', [], [
        P.write('palm-exp', 'ta-koto', '{okonomiyaki}を{make-ta}{koto}が{aru-masu}',
                'Bilang: “Saya pernah membuat okonomiyaki.”', 'Say: “I have made okonomiyaki before.”'),
        P.write('palm-tekara', 'te-kara',
                ['[{self}は]{wash-te-kara}{breakfast}を{eat-masu}',
                 '[{self}は]てを{wash-te-kara}{breakfast}を{eat-masu}',
                 '[{self}は]手を{wash-te-kara}{breakfast}を{eat-masu}'],
                'Bilang: “Setelah mencuci, saya sarapan.”', 'Say: “After washing, I eat breakfast.”'),
        P.write('palm-naru', 'ni-naru', '{already}{night}に{naru-mashita}',
                'Bilang: “Sudah menjadi malam.”', 'Say: “It has already become night.”'),
        understand('palm-listen', 'listen', [EXP_MT_FUJI, YES_ONCE], [EXP_MT_FUJI, NO_NEVER], [BECOME_WARM]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-exp', 'ta-koto', '{this-n}{manga}を{read-ta}{koto}が{aru-masu}',
                'Bilang: “Saya pernah membaca manga ini.”', 'Say: “I have read this manga before.”'),
        P.write('review-tekara', 'te-kara', '{dinner}を{eat-te-kara}{medicine}を{drink-masu}',
                'Bilang: “Setelah makan malam, saya minum obat.”', 'Say: “After eating dinner, I take medicine.”'),
        P.write('review-naru', 'ni-naru', '{japanese-lang}が{skilled-ni}{naru-mashita}',
                'Bilang: “Bahasa Jepangnya jadi makin mahir.”', 'Say: “Their Japanese has gotten really good.”'),
        understand('review-listen', 'listen', [EXP_MT_FUJI, NO_NEVER], [EXP_MT_FUJI, YES_ONCE], [AFTER_RETURN]),
        *(match(f'review-words-{name}', words) for name, words in {
            'culture': GROUPS['culture'],
            'places': GROUPS['places'],
            'freq': GROUPS['freq'],
            'ta1': GROUPS['ta1'],
            'ta2': GROUPS['ta2'],
            'tekara': GROUPS['tekara'],
            'change1': ['naru-v', 'naru-masu', 'naru-mashita'],
            'change2': ['warm-ku', 'cold-ku', 'skilled-ni'],
        }.items()),
    ]),
])
