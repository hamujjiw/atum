import paw33  # noqa: F401  kata Paw 33 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('give-v', 'あげる', 'memberi (kepada orang lain)', 'to give (to someone else)'),
    word('receive-v', 'もらう', 'menerima', 'to receive'),
    word('give-me-v', 'くれる', 'memberi (kepada saya/keluarga)', 'to give (to me/my family)'),
    word('glad-v', 'よろこぶ', 'senang, gembira', 'to be glad, to rejoice', '喜ぶ'),
    word('guide-v', 'あんないする', 'memandu, menemani berkeliling', 'to guide, to show around', '案内する'),
    form('carry-te', 'もって', 'membawa (bentuk て)', 'carry (て-form)', '持って'),
    form('buy-te', 'かって', 'membeli (bentuk て)', 'buy (て-form)', '買って'),
    form('make-te', 'つくって', 'membuat (bentuk て)', 'make (て-form)', '作って'),
    form('send-te', 'おくって', 'mengirim (bentuk て)', 'send (て-form)', '送って'),
    form('guide-te', 'あんないして', 'memandu (bentuk て)', 'guide (て-form)', '案内して'),
    word('various', 'いろいろ', 'bermacam-macam, banyak hal', 'various, many things'),
    word('chocolate', 'チョコレート', 'cokelat', 'chocolate'),
    word('scarf-n', 'マフラー', 'syal', 'scarf'),
    word('flower-bouquet', 'はなたば', 'buket bunga', 'bouquet of flowers', '花束'),
    form('give-masu', 'あげます', 'memberi (sopan)', 'give (polite)'),
    form('give-mashita', 'あげました', 'telah memberi (sopan)', 'gave (polite)'),
    form('receive-masu', 'もらいます', 'menerima (sopan)', 'receive (polite)'),
    form('receive-mashita', 'もらいました', 'telah menerima (sopan)', 'received (polite)'),
    form('give-me-masu', 'くれます', 'memberi ke saya (sopan)', 'give to me (polite)'),
    form('give-me-mashita', 'くれました', 'telah memberi ke saya (sopan)', 'gave to me (polite)'),
    form('glad-mashita', 'よろこびました', 'sangat senang (lampau sopan)', 'was glad (polite past)', '喜びました'),
    form('thanks-past', 'ありがとうございました', 'terima kasih banyak (atas yang sudah dilakukan)', 'thank you very much (for what was done)'),
]

P = Paw(34, text('Ceritakan memberi, menerima, dan saling membantu', 'Talk about giving, receiving, and helping each other'), WORDS, [], {
    'give-receive': {'title': 'あげる、もらう、くれる',
                     'reason': text('あげる: saya/orang memberi ke orang lain. もらう: menerima dari (に). くれる: orang lain memberi kepada saya/keluarga.',
                                    'あげる: give to others. もらう: receive from (に). くれる: someone gives to me/my family.')},
    'te-ageru-morau': {'title': 'Vてあげる、Vてもらう',
                       'reason': text('Vてあげます: melakukan sesuatu untuk orang lain. Vてもらいます: meminta/menerima bantuan seseorang.',
                                      'Vてあげます: do something for someone. Vてもらいます: have someone do something for you.')},
    'te-kureru': {'title': 'NがVてくれます',
                  'reason': text('Untuk berterima kasih atas kebaikan orang lain kepada kita: Orang + が + Vてくれました.',
                                 'To express gratitude for someone’s kindness to us: Person + が + Vてくれました.')},
}, prev='paw-33')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    {'char': '父', 'word': 'father', 'jp': '父', 'reading': 'ちち',
     'example': {'jp': '父', 'kana': 'ちち', 'meaning': text('ayah saya', 'my father')}},
    {'char': '母', 'word': 'mother', 'jp': '母', 'reading': 'はは',
     'example': {'jp': '母', 'kana': 'はは', 'meaning': text('ibu saya', 'my mother')}},
    {'char': '友', 'word': 'friend', 'jp': '友達', 'reading': 'とも',
     'example': {'jp': '友達', 'kana': 'ともだち', 'meaning': text('teman', 'friend')}},
]

GIVE_MOTHER = L('{self}は{mother}に{flower-bouquet}を{give-mashita}', 'Saya memberi buket bunga kepada ibu.',
                'I gave a bouquet of flowers to my mother.', 'give-receive')
GIVE_FRIEND = L('{friend}に{chocolate}を{give-masu}', 'Saya memberi cokelat kepada teman.',
                'I give chocolate to my friend.', 'give-receive')
RECEIVE_FATHER = L('{self}は{father}に{camera}を{receive-mashita}', 'Saya menerima kamera dari ayah.',
                   'I received a camera from my father.', 'give-receive')
RECEIVE_FRIEND = L('{friend}に{present}を{receive-mashita}', 'Saya menerima hadiah dari teman.',
                   'I received a present from my friend.', 'give-receive')
KURE_GRANDMA = L('{grandma}が{sweets}を{give-me-mashita}', 'Nenek memberi saya camilan.',
                 'Grandma gave me sweets.', 'give-receive')
KURE_MOTHER = L('{mother}が{scarf-n}を{give-me-mashita}', 'Ibu memberi saya syal.',
                'My mother gave me a scarf.', 'give-receive')
GRANDMA_GLAD = L('{grandma}はとても{glad-mashita}', 'Nenek sangat senang.',
                 'Grandma was very glad.', None)
ASK_FROM_WHO = L('{who}に{this-n}{scarf-n}を{receive-mashita}か', 'Dari siapa kamu menerima syal ini?',
                 'Who did you receive this scarf from?', 'give-receive')
ANS_FROM_MOTHER = L('{mother}に{receive-mashita}', 'Saya menerimanya dari ibu.',
                    'I received it from my mother.', 'give-receive')

TE_AGERU_LEND = L('{self}は{friend}に{umbrella}を{lend-te}{give-mashita}',
                  'Saya meminjamkan payung kepada teman.',
                  'I lent an umbrella to my friend.', 'te-ageru-morau')
TE_AGERU_GUIDE = L('{self}は{friend}に{hiroshima}を{guide-te}{give-masu}',
                   'Saya memandu teman berkeliling Hiroshima.',
                   'I show my friend around Hiroshima.', 'te-ageru-morau')
TE_MORAU_TEACH = L('{self}は{teacher}に{kanji-n}を{teach-te}{receive-mashita}',
                   'Saya diajari kanji oleh guru.',
                   'I had the teacher teach me kanji.', 'te-ageru-morau')
TE_MORAU_SEND = L('{father}に{photo}を{send-te}{receive-mashita}',
                  'Saya dikirimi foto oleh ayah.',
                  'I had my father send me photos.', 'te-ageru-morau')
TE_MORAU_BUY = L('{older-sister}に{book}を{buy-te}{receive-masu}',
                 'Saya dibelikan buku oleh kakak perempuan.',
                 'I have my older sister buy a book for me.', 'te-ageru-morau')
TE_PLAIN_PAIR = L('{present}を{give-v}、{receive-v}、{give-me-v}。{glad-v}、{guide-v}',
                  'Memberi, menerima, diberi; gembira dan memandu.',
                  'Give, receive, be given; be glad and guide.', 'give-receive')

KURE_TEACH = L('{teacher}が{japanese-lang}を{teach-te}{give-me-mashita}',
               'Guru mengajari saya bahasa Jepang.',
               'The teacher taught me Japanese.', 'te-kureru')
KURE_CARRY = L('{friend}が{luggage}を{carry-te}{give-me-mashita}',
               'Teman membawakan barang bawaan saya.',
               'My friend carried my luggage for me.', 'te-kureru')
KURE_COOK = L('{mother}が{dinner}を{make-te}{give-me-mashita}',
              'Ibu membuatkan makan malam untuk saya.',
              'My mother made dinner for me.', 'te-kureru')
KURE_GUIDE = L('{hiroshima}の{friend}が{miyajima}を{guide-te}{give-me-mashita}',
               'Teman di Hiroshima memandu saya berkeliling Miyajima.',
               'My friend in Hiroshima guided me around Miyajima.', 'te-kureru')
KURE_THANKS = L('{various}{teach-te}くれて、{thanks-past}',
                'Terima kasih banyak sudah mengajari berbagai hal.',
                'Thank you very much for teaching me so many things.', 'te-kureru')
KURE_HELP = L('{colleague}が{work-n}を{help-te}{give-me-masu}',
              'Rekan kerja membantu pekerjaan saya.',
              'My colleague helps me with my work.', 'te-kureru')
ASK_WHO_TAUGHT = L('{who}が{japanese-lang}を{teach-te}{give-me-mashita}か',
                   'Siapa yang mengajarimu bahasa Jepang?',
                   'Who taught you Japanese?', 'te-kureru')

GROUPS = {
    'gr-base': ['give-v', 'receive-v', 'give-me-v', 'glad-v', 'guide-v'],
    'gr-gifts': ['various', 'chocolate', 'scarf-n', 'flower-bouquet'],
    'gr-te': ['carry-te', 'buy-te', 'make-te', 'send-te', 'guide-te'],
    'gr-masu1': ['give-masu', 'give-mashita', 'receive-masu', 'receive-mashita'],
    'gr-masu2': ['give-me-masu', 'give-me-mashita', 'glad-mashita', 'thanks-past'],
}

PAW34 = P.build([
    step('one', 'Memberi dan menerima (あげる、もらう、くれる)', 'Giving and receiving (あげる、もらう、くれる)', [
        {'words': [*GROUPS['gr-gifts'], *GROUPS['gr-masu1'], 'give-me-masu', 'give-me-mashita', 'glad-mashita']},
        P.pattern('give-receive', 'あげる = memberi ke orang lain; もらう = menerima dari (に); くれる = orang lain memberi ke saya.',
                  'あげる = give to others; もらう = receive from (に); くれる = someone gives to me.',
                  GIVE_MOTHER, KURE_GRANDMA),
        {'carrier': '父'},
        {'carrier': '母'},
        {'carrier': '友'},
    ], [
        understand('gr-listen', 'listen', [ASK_FROM_WHO, ANS_FROM_MOTHER], [GIVE_MOTHER], [KURE_GRANDMA]),
        understand('gr-read', 'read', [RECEIVE_FATHER], [RECEIVE_FRIEND], [KURE_MOTHER]),
        understand('gr-more', 'read', [GIVE_FRIEND], [GRANDMA_GLAD], [KURE_GRANDMA]),
        P.carrier('carrier-chichi', 'father', ['father', 'mother', 'friend']),
        P.carrier('carrier-haha', 'mother', ['mother', 'father', 'friend']),
        P.carrier('carrier-tomo', 'friend', ['friend', 'father', 'mother']),
        P.write('gr-give-guided', 'give-receive', '[{self}は]{mother}に{flower-bouquet}を{give-mashita}',
                'Bilang: “Saya memberi buket bunga kepada ibu.”', 'Say: “I gave a bouquet of flowers to my mother.”'),
        P.write('gr-kure-guided', 'give-receive', '{grandma}が{sweets}を{give-me-mashita}',
                'Bilang: “Nenek memberi saya camilan.”', 'Say: “Grandma gave me sweets.”'),
        match('gr-gifts-words', GROUPS['gr-gifts']),
        match('gr-masu1-words', GROUPS['gr-masu1']),
    ]),
    step('two', 'Melakukan untuk orang lain & dibantu (Vてあげる、Vてもらう)', 'Doing favors & receiving favors (Vてあげる、Vてもらう)', [
        {'words': [*GROUPS['gr-base'], *GROUPS['gr-te']]},
        P.pattern('te-ageru-morau', 'Vてあげます untuk membantu orang lain; Vてもらいます saat kita menerima bantuan seseorang.',
                  'Use Vてあげます when doing a favor; use Vてもらいます when receiving a favor.',
                  TE_AGERU_LEND, TE_MORAU_TEACH),
    ], [
        understand('tam-listen', 'listen', [TE_AGERU_LEND], [TE_MORAU_TEACH], [TE_MORAU_SEND]),
        understand('tam-read', 'read', [TE_AGERU_GUIDE], [TE_MORAU_BUY], [TE_PLAIN_PAIR]),
        P.write('tam-lend-guided', 'te-ageru-morau', '[{self}は]{friend}に{umbrella}を{lend-te}{give-mashita}',
                'Bilang: “Saya meminjamkan payung kepada teman.”', 'Say: “I lent an umbrella to my friend.”'),
        P.write('tam-teach-guided', 'te-ageru-morau', '[{self}は]{teacher}に{kanji-n}を{teach-te}{receive-mashita}',
                'Bilang: “Saya diajari kanji oleh guru.”', 'Say: “I had the teacher teach me kanji.”'),
        match('gr-base-words', GROUPS['gr-base']),
        match('gr-te-words', GROUPS['gr-te']),
    ]),
    step('three', 'Berterima kasih atas kebaikan (NがVてくれます)', 'Thanking someone for their help (NがVてくれます)', [
        {'words': ['thanks-past']},
        P.pattern('te-kureru', 'Orang + が + Vてくれました menekankan rasa syukur atas kebaikan orang itu kepada kita.',
                  'Person + が + Vてくれました highlights gratitude for someone’s kindness toward us.',
                  KURE_TEACH, KURE_CARRY),
    ], [
        understand('tk-listen', 'listen', [ASK_WHO_TAUGHT, KURE_TEACH], [KURE_CARRY], [KURE_COOK]),
        understand('tk-read', 'read', [KURE_GUIDE], [KURE_THANKS], [KURE_HELP]),
        P.write('tk-teach-guided', 'te-kureru', '{teacher}が{japanese-lang}を{teach-te}{give-me-mashita}',
                'Bilang: “Guru mengajari saya bahasa Jepang.”', 'Say: “The teacher taught me Japanese.”'),
        P.write('tk-carry-guided', 'te-kureru', '{friend}が{luggage}を{carry-te}{give-me-mashita}',
                'Bilang: “Teman membawakan barang bawaan saya.”', 'Say: “My friend carried my luggage for me.”'),
        match('gr-masu2-words', GROUPS['gr-masu2']),
    ]),
    step('four', 'Berbagi hadiah dan berterima kasih di Hiroshima', 'Sharing gifts and saying thanks in Hiroshima', [], [
        understand('mix-listen', 'listen', [ASK_WHO_TAUGHT, KURE_TEACH], [ASK_FROM_WHO, ANS_FROM_MOTHER], [KURE_GUIDE]),
        understand('mix-read', 'read', [KURE_THANKS], [TE_MORAU_SEND], [GRANDMA_GLAD]),
        P.write('gr-transfer', 'give-receive', '[{self}は]{father}に{camera}を{receive-mashita}',
                'Bilang: “Saya menerima kamera dari ayah.”', 'Say: “I received a camera from my father.”'),
        P.write('tam-transfer', 'te-ageru-morau', '[{self}は]{father}に{photo}を{send-te}{receive-mashita}',
                'Bilang: “Saya dikirimi foto oleh ayah.”', 'Say: “I had my father send me photos.”'),
        P.write('tk-transfer', 'te-kureru', '{mother}が{dinner}を{make-te}{give-me-mashita}',
                'Bilang: “Ibu membuatkan makan malam untuk saya.”', 'Say: “My mother made dinner for me.”'),
    ]),
    step('palm', 'Ceritakan memberi, menerima, dan saling membantu', 'Talk about giving, receiving, and helping each other', [], [
        P.write('palm-gr', 'give-receive', '[{self}は]{friend}に{present}を{receive-mashita}',
                'Bilang: “Saya menerima hadiah dari teman.”', 'Say: “I received a present from my friend.”'),
        P.write('palm-tam', 'te-ageru-morau',
                ['[{self}は]{friend}に{hiroshima}を{guide-te}{give-masu}',
                 '[{self}は]{friend}を{hiroshima}へ{guide-te}{give-masu}',
                 '[{self}は]{friend}を{hiroshima}に{guide-te}{give-masu}',
                 '[{self}は]{hiroshima}を{guide-te}{give-masu}'],
                'Bilang: “Saya memandu teman berkeliling Hiroshima.”', 'Say: “I show my friend around Hiroshima.”'),
        P.write('palm-tk', 'te-kureru', '{various}{teach-te}くれて{thanks-past}',
                'Bilang: “Terima kasih banyak sudah mengajari berbagai hal.”', 'Say: “Thank you very much for teaching so many things.”'),
        understand('palm-listen', 'listen', [ASK_FROM_WHO, ANS_FROM_MOTHER], [ASK_WHO_TAUGHT, KURE_TEACH], [KURE_HELP]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-gr', 'give-receive', '{mother}が{scarf-n}を{give-me-mashita}',
                'Bilang: “Ibu memberi saya syal.”', 'Say: “My mother gave me a scarf.”'),
        P.write('review-tam', 'te-ageru-morau', '[{self}は]{teacher}に{kanji-n}を{teach-te}{receive-mashita}',
                'Bilang: “Saya diajari kanji oleh guru.”', 'Say: “I had the teacher teach me kanji.”'),
        P.write('review-tk', 'te-kureru', '{friend}が{luggage}を{carry-te}{give-me-mashita}',
                'Bilang: “Teman membawakan barang bawaan saya.”', 'Say: “My friend carried my luggage for me.”'),
        understand('review-listen', 'listen', [ASK_WHO_TAUGHT, KURE_TEACH], [ASK_FROM_WHO, ANS_FROM_MOTHER], [KURE_COOK]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
