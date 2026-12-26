import paw10  # noqa: F401  kata Paw 10 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('morning-t', 'あさ', 'pagi', 'morning', '朝'),
    word('noon', 'ひる', 'siang', 'noon', '昼'),
    word('night', 'よる', 'malam', 'night', '夜'),
    word('every-day', 'まいにち', 'setiap hari', 'every day', '毎日'),
    word('every-morning', 'まいあさ', 'setiap pagi', 'every morning', '毎朝'),
    word('every-night', 'まいばん', 'setiap malam', 'every night', '毎晩'),
    word('wake-v', 'おきる', 'bangun', 'to get up', '起きる'),
    word('sleep-v', 'ねる', 'tidur', 'to sleep', '寝る'),
    word('good-night', 'おやすみなさい', 'selamat tidur', 'good night', 'お休みなさい'),
    form('wake-masu', 'おきます', 'bangun (sopan)', 'get up (polite)', '起きます'),
    form('sleep-masu', 'ねます', 'tidur (sopan)', 'sleep (polite)', '寝ます'),
    word('rest-v', 'やすむ', 'istirahat', 'to rest', '休む'),
    word('study-v', 'べんきょうする', 'belajar', 'to study', '勉強する'),
    word('read-v', 'よむ', 'membaca', 'to read', '読む'),
    word('write-v', 'かく', 'menulis', 'to write', '書く'),
    word('listen-v', 'きく', 'mendengar', 'to listen', '聞く'),
    word('watch-v', 'みる', 'menonton', 'to watch', '見る'),
    word('do-v', 'する', 'melakukan', 'to do'),
    form('rest-masu', 'やすみます', 'istirahat (sopan)', 'rest (polite)', '休みます'),
    form('study-masu', 'べんきょうします', 'belajar (sopan)', 'study (polite)', '勉強します'),
    form('read-masu', 'よみます', 'membaca (sopan)', 'read (polite)', '読みます'),
    form('write-masu', 'かきます', 'menulis (sopan)', 'write (polite)', '書きます'),
    form('watch-masu', 'みます', 'menonton (sopan)', 'watch (polite)', '見ます'),
    form('eat-masen', 'たべません', 'tidak makan', "don't eat", '食べません'),
    form('drink-masen', 'のみません', 'tidak minum', "don't drink", '飲みません'),
    form('watch-masen', 'みません', 'tidak menonton', "don't watch", '見ません'),
    form('read-masen', 'よみません', 'tidak membaca', "don't read", '読みません'),
    word('always', 'いつも', 'selalu', 'always'),
    word('often', 'よく', 'sering', 'often'),
    word('sometimes', 'ときどき', 'kadang-kadang', 'sometimes', '時々'),
    word('not-much', 'あまり', 'jarang (+ません)', 'not much (+ません)'),
    word('wear-v', 'きる', 'memakai (baju)', 'to wear', '着る'),
    word('take-off-v', 'ぬぐ', 'melepas (baju)', 'to take off', '脱ぐ'),
    word('wash-v', 'あらう', 'mencuci', 'to wash', '洗う'),
]

P = Paw(11, text('Ceritakan rutinitas', 'Tell your routine'), WORDS, [], {
    'freq': {'title': 'まいにち、よく＋Vます',
             'reason': text('まいにち, よく, ときどき, いつも pakai ます.', 'まいにち, よく, ときどき, いつも take ます.')},
    'masen': {'title': 'Vません',
              'reason': text('Tidak melakukan: ます jadi ません.', "Don't do it: ます becomes ません.")},
    'amari': {'title': 'あまりVません',
              'reason': text('あまり selalu dengan ません.', 'あまり always takes ません.')},
}, prev='paw-10')
L = P.line
CARRIERS = P.carriers
CARRIERS += [carrier('毎', 'every-day', 'まい'), carrier('朝', 'morning-t', 'あさ'), carrier('夜', 'night', 'よる')]

NIGHT_TEN = L('{every-night}{ten}{hour-o}に{sleep-masu}', 'Setiap malam saya tidur jam sepuluh.',
              'I go to bed at ten every night.', 'freq')
MORNING_COFFEE = L('{every-morning}{coffee}を{drink-masu}', 'Setiap pagi saya minum kopi.',
                   'I drink coffee every morning.', 'freq')
ALWAYS_SIX = L('{always}{six}{hour-o}に{wake-masu}', 'Saya selalu bangun jam enam.', 'I always get up at six.', 'freq')
EVERYDAY_STUDY = L('{every-day}{study-masu}', 'Saya belajar setiap hari.', 'I study every day.', 'freq')
OFTEN_READ = L('{often}{book}を{read-masu}', 'Saya sering membaca buku.', 'I often read books.', 'freq')
SOMETIMES_TV = L('{sometimes}{tv}を{watch-masu}', 'Kadang-kadang saya menonton TV.', 'I sometimes watch TV.', 'freq')
WAKE_SIX = L('{every-morning}{six}{hour-o}に{wake-masu}', 'Setiap pagi saya bangun jam enam.',
             'I get up at six every morning.', 'freq')
NOON_REST = L('{noon}{rest-masu}', 'Siang saya istirahat.', 'I rest at noon.', None)
MORNING_BREAD = L('{every-morning}{bread}を{eat-masu}', 'Setiap pagi saya makan roti.',
                  'I eat bread every morning.', 'freq')
MORNING_EGG = L('{every-morning}{egg}を{eat-masu}', 'Setiap pagi saya makan telur.',
                'I eat eggs every morning.', 'freq')
MORNING_MILK = L('{every-morning}{milk}を{drink-masu}', 'Setiap pagi saya minum susu.',
                 'I drink milk every morning.', 'freq')
EVERYDAY_WATER = L('{every-day}{water}を{drink-masu}', 'Setiap hari saya minum air.',
                   'I drink water every day.', 'freq')
EVERYDAY_VEGETABLE = L('{every-day}{vegetable}を{eat-masu}', 'Setiap hari saya makan sayur.',
                       'I eat vegetables every day.', 'freq')
EVERYDAY_APPLE = L('{every-day}{apple}を{eat-masu}', 'Setiap hari saya makan apel.',
                   'I eat an apple every day.', 'freq')
NOON_CURRY = L('{noon}に{curry}を{eat-masu}', 'Siang hari saya makan kari.', 'I eat curry at noon.', None)
NOON_RAMEN = L('{noon}に{ramen}を{eat-masu}', 'Siang hari saya makan ramen.', 'I eat ramen at noon.', None)
NIGHT_FISH = L('{every-night}{fish}を{eat-masu}', 'Setiap malam saya makan ikan.', 'I eat fish every night.', 'freq')
NIGHT_TEA = L('{every-night}{tea}を{drink-masu}', 'Setiap malam saya minum teh.', 'I drink tea every night.', 'freq')
FATHER_COFFEE = L('{father}は{every-morning}{coffee}を{drink-masu}', 'Setiap pagi ayah saya minum kopi.',
                  'My father drinks coffee every morning.', 'freq')
MOTHER_FIVE = L('{mother}は{every-morning}{five}{hour-o}に{wake-masu}', 'Setiap pagi ibu saya bangun jam lima.',
                'My mother gets up at five every morning.', 'freq')
BROTHER_EIGHT = L('{younger-brother}は{every-night}{eight}{hour-o}に{sleep-masu}',
                  'Setiap malam adik laki-laki saya tidur jam delapan.',
                  'My younger brother goes to bed at eight every night.', 'freq')
ASK_WAKE = L('{every-morning}{nanji}に{wake-masu}か', 'Setiap pagi kamu bangun jam berapa?',
             'What time do you get up every morning?', 'freq')
NIGHT_TEN_HALF = L('{every-night}{ten}{hour-o}{half}に{sleep-masu}', 'Setiap malam saya tidur jam setengah sebelas.',
                   'I go to bed at half past ten every night.', 'freq')
WAKE_FIVE = L('{every-morning}{five}{hour-o}に{wake-masu}', 'Setiap pagi saya bangun jam lima.',
              'I get up at five every morning.', 'freq')
NO_COFFEE = L('{coffee}を{drink-masen}', 'Saya tidak minum kopi.', "I don't drink coffee.", 'masen')
NO_TV = L('{tv}を{watch-masen}', 'Saya tidak menonton TV.', "I don't watch TV.", 'masen')
NO_BREAKFAST = L('{breakfast}を{eat-masen}', 'Saya tidak sarapan.', "I don't eat breakfast.", 'masen')
NO_BOOK = L('{book}を{read-masen}', 'Saya tidak membaca buku.', "I don't read books.", 'masen')
NO_MILK = L('{milk}を{drink-masen}', 'Saya tidak minum susu.', "I don't drink milk.", 'masen')
NO_MEAT = L('{meat}を{eat-masen}', 'Saya tidak makan daging.', "I don't eat meat.", 'masen')
NO_PORK = L('{pork}を{eat-masen}', 'Saya tidak makan daging babi.', "I don't eat pork.", 'masen')
MOTHER_NO_COFFEE = L('{mother}は{coffee}を{drink-masen}', 'Ibu saya tidak minum kopi.',
                     "My mother doesn't drink coffee.", 'masen')
MOTHER_COFFEE = L('{mother}は{coffee}を{drink-masu}', 'Ibu saya minum kopi.', 'My mother drinks coffee.', None)
MOTHER_NO_MILK = L('{mother}は{milk}を{drink-masen}', 'Ibu saya tidak minum susu.', "My mother doesn't drink milk.",
                   'masen')
BROTHER_NO_VEGETABLE = L('{younger-brother}は{vegetable}を{eat-masen}', 'Adik laki-laki saya tidak makan sayur.',
                         "My younger brother doesn't eat vegetables.", 'masen')
NO_LUNCH = L('{lunch}を{eat-masen}', 'Saya tidak makan siang.', "I don't eat lunch.", 'masen')

RARE_TV = L('{not-much}{tv}を{watch-masen}', 'Saya jarang menonton TV.', "I don't watch much TV.", 'amari')
RARE_COFFEE = L('{not-much}{coffee}を{drink-masen}', 'Saya jarang minum kopi.', "I don't drink much coffee.", 'amari')
RARE_BOOK = L('{not-much}{book}を{read-masen}', 'Saya jarang membaca buku.', "I don't read books much.", 'amari')
BROTHER_VEGETABLE = L('{younger-brother}は{vegetable}を{eat-masu}', 'Adik laki-laki saya makan sayur.',
                      'My younger brother eats vegetables.', None)
BROTHER_NO_MEAT = L('{younger-brother}は{meat}を{eat-masen}', 'Adik laki-laki saya tidak makan daging.',
                    "My younger brother doesn't eat meat.", 'masen')
YES_MEAT = L('{meat}を{eat-masu}', 'Saya makan daging.', 'I eat meat.', None)
RARE_FISH = L('{not-much}{fish}を{eat-masen}', 'Saya jarang makan ikan.', "I don't eat much fish.", 'amari')
RARE_FRUIT = L('{not-much}{fruit}を{eat-masen}', 'Saya jarang makan buah.', "I don't eat much fruit.", 'amari')
RARE_JUICE = L('{not-much}{juice}を{drink-masen}', 'Saya jarang minum jus.', "I don't drink much juice.", 'amari')
FATHER_RARE_TV = L('{father}は{not-much}{tv}を{watch-masen}', 'Ayah saya jarang menonton TV.',
                   "My father doesn't watch much TV.", 'amari')
FATHER_OFTEN_TV = L('{father}は{often}{tv}を{watch-masu}', 'Ayah saya sering menonton TV.',
                    'My father often watches TV.', 'freq')
FATHER_RARE_BOOK = L('{father}は{not-much}{book}を{read-masen}', 'Ayah saya jarang membaca buku.',
                     "My father doesn't read books much.", 'amari')
OFTEN_FISH = L('{often}{fish}を{eat-masu}', 'Saya sering makan ikan.', 'I often eat fish.', 'freq')
OFTEN_JUICE = L('{often}{juice}を{drink-masu}', 'Saya sering minum jus.', 'I often drink juice.', 'freq')
OFTEN_CURRY = L('{often}{curry}を{eat-masu}', 'Saya sering makan kari.', 'I often eat curry.', 'freq')
SOMETIMES_RAMEN = L('{sometimes}{ramen}を{eat-masu}', 'Kadang-kadang saya makan ramen.',
                    'I sometimes eat ramen.', 'freq')
ASK_READ = L('{often}{book}を{read-masu}か', 'Apakah kamu sering membaca buku?', 'Do you often read books?', 'freq')
REPLY_READ = L('{no}、{not-much}{read-masen}', 'Tidak, saya jarang membaca.', "No, I don't read much.", 'amari')
REPLY_WATCH = L('{no}、{not-much}{watch-masen}', 'Tidak, saya jarang menonton.', "No, I don't watch much.", 'amari')
REPLY_READ_YES = L('{yes}、{every-day}{read-masu}', 'Ya, saya membaca setiap hari.', 'Yes, I read every day.', 'freq')

GROUPS = {
    'times': ['morning-t', 'noon', 'night'],
    'every': ['every-day', 'every-morning', 'every-night'],
    'sleep': ['wake-v', 'sleep-v', 'good-night'],
    'sleep-polite': ['wake-masu', 'sleep-masu', 'every-day'],
    'study': ['study-v', 'read-v', 'write-v'],
    'senses': ['listen-v', 'watch-v', 'do-v', 'rest-v'],
    'polite': ['study-masu', 'read-masu', 'watch-masu', 'write-masu', 'rest-masu'],
    'neg': ['eat-masen', 'drink-masen', 'watch-masen', 'read-masen'],
    'freq': ['always', 'often', 'sometimes', 'not-much'],
    'clothes': ['wear-v', 'take-off-v', 'wash-v'],
}
TIME = ['every-day', 'morning-t', 'night']

PAW11 = P.build([
    step('one', 'Pagi dan malam', 'Morning and night', [
        {'words': [*GROUPS['times'], *GROUPS['every'], *GROUPS['sleep'], 'wake-masu', 'sleep-masu']},
        P.pattern('freq', 'Kata waktu dulu, lalu Vます.', 'Time word first, then Vます.', NIGHT_TEN, MORNING_COFFEE),
        {'carrier': '毎'}, {'carrier': '朝'}, {'carrier': '夜'},
    ], [
        understand('freq-listen', 'listen', [WAKE_SIX], [NIGHT_TEN], [MORNING_COFFEE]),
        understand('freq-read', 'read', [NOON_CURRY], [NOON_RAMEN], [MORNING_EGG]),
        understand('freq-read-2', 'read', [MORNING_MILK], [MORNING_COFFEE], [EVERYDAY_WATER]),
        understand('freq-read-3', 'read', [EVERYDAY_WATER], [MORNING_MILK], [EVERYDAY_VEGETABLE]),
        understand('freq-read-4', 'read', [FATHER_COFFEE], [MORNING_COFFEE], [MOTHER_FIVE]),
        understand('freq-read-5', 'read', [MORNING_EGG], [MORNING_BREAD], [EVERYDAY_APPLE]),
        understand('freq-read-6', 'read', [EVERYDAY_VEGETABLE], [EVERYDAY_APPLE], [NIGHT_FISH]),
        understand('freq-read-7', 'read', [NIGHT_FISH], [NIGHT_TEA], [EVERYDAY_VEGETABLE]),
        understand('freq-read-8', 'read', [MOTHER_FIVE, BROTHER_EIGHT],
                   [MOTHER_FIVE, NIGHT_TEN], [WAKE_FIVE, BROTHER_EIGHT]),
        understand('freq-read-9', 'read', [ASK_WAKE, WAKE_SIX], [ASK_WAKE, WAKE_FIVE], [ASK_WAKE, NIGHT_TEN_HALF]),
        understand('freq-read-10', 'read', [MORNING_BREAD, NIGHT_TEA],
                   [MORNING_BREAD, NIGHT_FISH], [MORNING_EGG, NIGHT_TEA]),
        P.carrier('carrier-every', 'every-day', TIME),
        P.carrier('carrier-morning', 'morning-t', TIME),
        P.carrier('carrier-night', 'night', TIME),
        P.write('freq-guided', 'freq', '[{self}は]{every-night}{ten}{hour-o}に{sleep-masu}',
                'Bilang: “Setiap malam saya tidur jam sepuluh.”', 'Say: “I go to bed at ten every night.”'),
        match('time-words', GROUPS['times']),
        match('every-words', GROUPS['every']),
        match('sleep-words', GROUPS['sleep']),
        match('sleep-polite-words', GROUPS['sleep-polite']),
    ]),
    step('two', 'Tidak melakukan', "Don't do it", [
        {'words': [*GROUPS['study'], *GROUPS['senses'], *GROUPS['polite'], *GROUPS['neg']]},
        P.pattern('masen', 'ます jadi ません.', 'ます becomes ません.', NO_COFFEE, NO_MEAT),
    ], [
        understand('masen-listen', 'listen', [NO_BREAKFAST], [NO_COFFEE], [MORNING_COFFEE]),
        understand('masen-read', 'read', [NO_BOOK], [NO_TV], [NO_BREAKFAST]),
        understand('masen-read-2', 'read', [NO_MILK, NO_LUNCH], [NO_MILK, NO_BREAKFAST], [NO_COFFEE, NO_LUNCH]),
        understand('masen-read-3', 'read', [NO_MEAT], [YES_MEAT], [NO_PORK]),
        understand('masen-read-4', 'read', [MOTHER_NO_COFFEE], [MOTHER_COFFEE], [MOTHER_NO_MILK]),
        understand('masen-read-5', 'read', [BROTHER_NO_VEGETABLE], [BROTHER_VEGETABLE], [BROTHER_NO_MEAT]),
        P.write('masen-guided', 'masen', '[{self}は]{coffee}を{drink-masen}', 'Bilang: “Saya tidak minum kopi.”',
                "Say: “I don't drink coffee.”"),
        match('study-words', GROUPS['study']),
        match('sense-words', GROUPS['senses']),
        match('polite-words', GROUPS['polite']),
        match('neg-words', GROUPS['neg']),
    ]),
    step('three', 'Seberapa sering?', 'How often?', [
        {'words': [*GROUPS['freq'], *GROUPS['clothes']]},
        P.pattern('amari', 'あまり + ません.', 'あまり + ません.', RARE_TV, RARE_FISH),
    ], [
        understand('amari-listen', 'listen', [RARE_BOOK], [OFTEN_READ], [NO_BOOK]),
        understand('freq-adverb-read', 'read', [SOMETIMES_TV], [RARE_TV], [NO_TV]),
        understand('amari-read-2', 'read', [RARE_JUICE], [OFTEN_JUICE], [RARE_COFFEE]),
        understand('amari-read-3', 'read', [RARE_FISH], [OFTEN_FISH], [RARE_FRUIT]),
        understand('amari-read-4', 'read', [FATHER_RARE_TV], [FATHER_OFTEN_TV], [FATHER_RARE_BOOK]),
        understand('amari-listen-2', 'listen', [ASK_READ, REPLY_READ], [ASK_READ, REPLY_READ_YES],
                   [ASK_READ, REPLY_WATCH]),
        understand('freq-adverb-read-4', 'read', [SOMETIMES_RAMEN, RARE_FRUIT], [SOMETIMES_RAMEN, RARE_FISH],
                   [OFTEN_CURRY, RARE_FRUIT]),
        P.write('amari-guided', 'amari', '[{self}は]{not-much}{tv}を{watch-masen}', 'Bilang: “Saya jarang menonton TV.”',
                "Say: “I don't watch much TV.”"),
        P.write('often-guided', 'freq', '[{self}は]{often}{book}を{read-masu}', 'Bilang: “Saya sering membaca buku.”',
                'Say: “I often read books.”'),
        match('freq-words', GROUPS['freq']),
        match('clothes-words', GROUPS['clothes']),
    ]),
    step('four', 'Hari-hariku', 'My days', [], [
        understand('mix-listen', 'listen', [EVERYDAY_STUDY], [NOON_REST], [SOMETIMES_TV]),
        understand('mix-read', 'read', [RARE_BOOK], [NO_BOOK], [OFTEN_READ]),
        P.write('masen-transfer', 'masen', '[{self}は]{breakfast}を{eat-masen}', 'Bilang: “Saya tidak sarapan.”',
                "Say: “I don't eat breakfast.”"),
        P.write('freq-transfer', 'freq', '[{self}は]{every-day}{study-masu}', 'Bilang: “Saya belajar setiap hari.”',
                'Say: “I study every day.”'),
        P.write('amari-transfer', 'amari', '[{self}は]{not-much}{book}を{read-masen}', 'Bilang: “Saya jarang membaca buku.”',
                "Say: “I don't read books much.”"),
    ]),
    step('palm', 'Ceritakan rutinitas', 'Tell your routine', [], [
        P.write('palm-freq', 'freq', '[{self}は]{always}{six}{hour-o}に{wake-masu}', 'Bilang: “Saya selalu bangun jam enam.”',
                'Say: “I always get up at six.”'),
        P.write('palm-masen', 'masen', '[{self}は]{tv}を{watch-masen}', 'Bilang: “Saya tidak menonton TV.”',
                "Say: “I don't watch TV.”"),
        P.write('palm-amari', 'amari', '[{self}は]{not-much}{coffee}を{drink-masen}', 'Bilang: “Saya jarang minum kopi.”',
                "Say: “I don't drink much coffee.”"),
        understand('palm-listen', 'listen', [MORNING_COFFEE, NO_BREAKFAST], [NO_COFFEE, NO_BREAKFAST],
                   [MORNING_COFFEE, RARE_TV]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-freq', 'freq', '[{self}は]{sometimes}{tv}を{watch-masu}', 'Bilang: “Kadang-kadang saya menonton TV.”',
                'Say: “I sometimes watch TV.”'),
        P.write('review-masen', 'masen', '[{self}は]{book}を{read-masen}', 'Bilang: “Saya tidak membaca buku.”',
                "Say: “I don't read books.”"),
        P.write('review-amari', 'amari', '[{self}は]{not-much}{tv}を{watch-masen}', 'Bilang: “Saya jarang menonton TV.”',
                "Say: “I don't watch much TV.”"),
        understand('review-listen', 'listen', [ALWAYS_SIX, NIGHT_TEN], [EVERYDAY_STUDY, NIGHT_TEN],
                   [ALWAYS_SIX, NO_TV]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
