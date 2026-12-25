"""〜たり〜たりする di Paw 41 (keputusan pemilik 26 Desember 2026).

Bentuk た diajarkan di jari satu dan dua Paw 41, jadi jari tiga, yang sebelumnya hanya mengulang dan memuat satu kanji,
mengajarkan 〜たり〜たりする. Nomor Paw, kata lama, dan soal lama tidak berubah.
"""
import copy

from paw30 import form
from pawkit import Paw, match, text, understand

PATTERN = 'tari-tari'

WORDS = [
    form('read-tari', 'よんだり', 'membaca dan lain-lain', 'reading and so on', '読んだり'),
    form('see-tari', 'みたり', 'melihat dan lain-lain', 'seeing and so on', '見たり'),
    form('climb-tari', 'のぼったり', 'mendaki dan lain-lain', 'climbing and so on', '登ったり'),
    form('enter-tari', 'はいったり', 'masuk dan lain-lain', 'entering and so on', '入ったり'),
    form('eat-tari', 'たべたり', 'makan dan lain-lain', 'eating and so on', '食べたり'),
    form('wear-tari', 'きたり', 'memakai baju dan lain-lain', 'wearing and so on', '着たり'),
]

P = Paw(30, text('Ceritakan pengalaman pernah mencoba', 'Talk about past experiences'), WORDS, [], {
    PATTERN: {'title': 'V1たり、V2たりします',
              'reason': text('Untuk menyebut beberapa kegiatan sebagai contoh: ganti た jadi たり, lalu tutup dengan します.',
                             'To list a few activities as examples: change た to たり, then end with します.')},
}, prev='paw-29')
L = P.line

SUNDAY = L('{sun}は{book}を{read-tari}、{movie}を{see-tari}します',
           'Hari Minggu saya kadang membaca buku, kadang menonton film.',
           'On Sundays I do things like read books and watch movies.', PATTERN)
YESTERDAY = L('{yesterday}は{manga}を{read-tari}、{movie}を{see-tari}しました',
              'Kemarin saya membaca manga, menonton film, dan lain-lain.',
              'Yesterday I did things like read manga and watch movies.', PATTERN)
TRIP = L('{travel}で{mountain}に{climb-tari}、{onsen}に{enter-tari}しました',
         'Waktu liburan saya mendaki gunung, berendam di onsen, dan lain-lain.',
         'On my trip I did things like climb a mountain and visit a hot spring.', PATTERN)
KYOTO = L('{kyoto}で{temple}を{see-tari}、{kimono}を{wear-tari}しました',
          'Di Kyoto saya melihat kuil, memakai kimono, dan lain-lain.',
          'In Kyoto I did things like see temples and wear a kimono.', PATTERN)
FESTIVAL = L('{festival}で{fireworks}を{see-tari}、{okonomiyaki}を{eat-tari}しました',
             'Di festival saya melihat kembang api, makan okonomiyaki, dan lain-lain.',
             'At the festival I did things like watch fireworks and eat okonomiyaki.', PATTERN)
HIROSHIMA = L('{hiroshima}で{castle}を{see-tari}、{ramen}を{eat-tari}しました',
              'Di Hiroshima saya melihat kastel, makan ramen, dan lain-lain.',
              'In Hiroshima I did things like see the castle and eat ramen.', PATTERN)
HOLIDAY = L('{day-off}は{soccer}を{see-tari}、{book}を{read-tari}します',
            'Hari libur saya menonton sepak bola, membaca buku, dan lain-lain.',
            'On days off I do things like watch soccer and read books.', PATTERN)

_SELF = '[{self}は]'
CARDS = [
    {'words': ['read-tari', 'see-tari']},
    P.pattern(PATTERN, 'Ganti た jadi たり untuk tiap kegiatan, lalu tutup dengan します atau しました.',
              'Change た to たり for each activity, then end with します or しました.', SUNDAY),
    {'words': ['climb-tari', 'enter-tari']},
    {'words': ['eat-tari', 'wear-tari']},
]
EXERCISES = [
    understand('tari-listen', 'listen', [SUNDAY], [YESTERDAY], [HOLIDAY]),
    understand('tari-read', 'read', [TRIP], [KYOTO], [HIROSHIMA]),
    understand('tari-read-2', 'read', [FESTIVAL], [HIROSHIMA], [KYOTO]),
    understand('tari-read-3', 'read', [HOLIDAY], [TRIP], [FESTIVAL]),
    P.write('tari-sunday-guided', PATTERN, '{sun}は{book}を{read-tari}{movie}を{see-tari}します',
            'Bilang: “Hari Minggu saya kadang membaca buku, kadang menonton film.”',
            'Say: “On Sundays I do things like read books and watch movies.”'),
    P.write('tari-kyoto-guided', PATTERN, '{kyoto}で{temple}を{see-tari}{kimono}を{wear-tari}しました',
            'Bilang: “Di Kyoto saya melihat kuil, memakai kimono, dan lain-lain.”',
            'Say: “In Kyoto I did things like see temples and wear a kimono.”'),
    match('tari-words', ['read-tari', 'see-tari', 'climb-tari', 'enter-tari', 'eat-tari']),
]
TRANSFER = P.write('tari-transfer', PATTERN, '{day-off}は{soccer}を{see-tari}{book}を{read-tari}します',
                   'Bilang: “Hari libur saya menonton sepak bola, membaca buku, dan lain-lain.”',
                   'Say: “On days off I do things like watch soccer and read books.”')
PALM = P.write('palm-write-tari', PATTERN, '{travel}で{mountain}に{climb-tari}{onsen}に{enter-tari}しました',
               'Bilang: “Waktu liburan saya mendaki gunung, berendam di onsen, dan lain-lain.”',
               'Say: “On my trip I did things like climb a mountain and visit a hot spring.”')
REVIEW = [
    P.write('review-write-tari', PATTERN, '{hiroshima}で{castle}を{see-tari}{ramen}を{eat-tari}しました',
            'Bilang: “Di Hiroshima saya melihat kastel, makan ramen, dan lain-lain.”',
            'Say: “In Hiroshima I did things like see the castle and eat ramen.”'),
    match('review-match-tari', ['read-tari', 'see-tari', 'wear-tari', 'eat-tari', 'enter-tari', 'climb-tari']),
]


def add_tari(paws):
    paw = next(p for p in paws if p['id'] == 'paw-41')
    paw['words'] = [*paw['words'], *copy.deepcopy(WORDS)]
    paw['patterns'] = {**paw['patterns'], PATTERN: P.patterns[PATTERN]}
    steps = {entry['key']: entry for entry in paw['steps']}
    three = steps['three']
    three['title'] = text('Sebutkan beberapa kegiatan (Vたり、Vたりします)', 'List a few activities (Vたり、Vたりします)')
    three['cards'] = [*copy.deepcopy(CARDS), *three['cards']]
    three['exercises'] = [*copy.deepcopy(EXERCISES), *three['exercises']]
    steps['four']['exercises'].insert(1, copy.deepcopy(TRANSFER))
    steps['palm']['exercises'].insert(1, copy.deepcopy(PALM))
    steps['review']['exercises'].extend(copy.deepcopy(REVIEW))
