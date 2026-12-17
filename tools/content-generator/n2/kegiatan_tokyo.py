"""Obrolan, cerita, surat, dan tiket Tokyo yang langsung tersambung ke tahap Paw, sama seperti Osaka, Kyoto, Nagoya,
dan Yokohama. Pemeriksaannya memakai kamus Paw di n2/kegiatan_yokohama.py (mewarisi YokohamaKamus): tiap kalimat hanya
boleh memuat kata, pola, dan kanji yang sudah diajarkan sampai Paw pemicunya.

Ritme per tahap peta Paw sama dengan Yokohama: obrolan setelah Paw pertama tahap, cerita setelah Paw kedua, surat
setelah tahapnya selesai.
"""
from contextlib import contextmanager

import core
from n2.kegiatan_yokohama import YokohamaKamus
from n3.kegiatan_osaka import chat, story

FIRST = 217
_LEGACY_LETTER_STAGES = [2, 3, 5, 6, 8, 9, 11, 12]
ACTIVITY_STAGES = list(range(1, 13))
# Tahap lama 66..73 (kartu kota Tokyo, n2/kota9.py) dipetakan berurutan ke tahap peta Paw yang punya kegiatan.
LETTER_STAGE = {
    **{66 + i: k for i, k in enumerate(_LEGACY_LETTER_STAGES)},
    **{9000 + k: k for k in ACTIVITY_STAGES if k not in _LEGACY_LETTER_STAGES},
}
CHAT_PAWS = [f'paw-{FIRST + 2 * (k - 1)}' for k in ACTIVITY_STAGES]
STORY_PAWS = [f'paw-{FIRST + 2 * (k - 1) + 1}' for k in ACTIVITY_STAGES]
LETTER_LIMIT = {sid: f'paw-{FIRST + 2 * k - 1}' for sid, k in LETTER_STAGE.items()}
NAMES = [('おだいば', 'おだいば', 'Odaiba'), ('スカイツリー', 'すかいつりー', 'Skytree')]
# Potongan tata bahasa Tokyo tanpa butir sendiri (teks tetap templat Paw), selain yang sudah ada untuk N3 dan Yokohama.
GRAMMAR = {
    'をのぞいて': 'kecuali', 'のぞいて': 'kecuali',
    'はべつとして': 'terlepas dari', 'べつとして': 'terlepas dari',
    'はさておき': 'kesampingkan dulu', 'さておき': 'kesampingkan dulu',
    'だけのことはある': 'sepadan dengan namanya', 'だけのことはあります': 'sepadan dengan namanya',
    'だけましだ': 'setidaknya masih mending', 'だけましです': 'setidaknya masih mending',
    'ほどのことではない': 'bukan hal besar sampai perlu', 'ほどのことではありません': 'bukan hal besar sampai perlu',
    'にひきかえ': 'berbanding terbalik dengan', 'ひきかえ': 'berbanding terbalik dengan',
    'とはいえ': 'meskipun begitu',
    'つつも': 'meskipun sambil', 'しつつも': 'meskipun sambil', 'しりつつも': 'meski tahu',
    'にたる': 'layak untuk', 'たる': 'layak untuk',
    'ようにも': 'mau dilakukan pun', 'いこうにも': 'mau pergi pun', 'しようにも': 'mau lakukan pun',
    'させようにも': 'mau membuat / menyuruh melakukan pun', 'はいろうにも': 'mau masuk pun', 'はいれません': 'tidak bisa masuk',
    'にはおよばない': 'tidak perlu sampai / tak sebanding', 'にはおよびません': 'tidak perlu sampai / tak sebanding',
    'およばない': 'tak sebanding', 'およびません': 'tak sebanding',
    'のうえでは': 'di atas kertas / secara teori', 'うえでは': 'di atas kertas / secara teori',
    'うえは': 'karena sudah terlanjur',
    'ことにはならない': 'bukan berarti', 'ことにはなりません': 'bukan berarti',
    'としては': 'sebagai / dari posisi',
    'にしたら': 'kalau jadi / bagi',
    'からいうと': 'dilihat dari segi',
    'からみれば': 'bila dilihat dari',
    'をつうじて': 'melalui / sepanjang', 'つうじて': 'melalui / sepanjang',
    'にいたるまで': 'hingga sampai ke', 'いたるまで': 'hingga sampai ke',
    'しだいで': 'tergantung pada',
    'ゆえに': 'oleh karena (resmi)',
    'にかぎる': 'paling mantap', 'にかぎります': 'paling mantap',
    'というわけだ': 'jadi artinya', 'というわけです': 'jadi artinya',
    'というわけではない': 'bukan berarti selalu', 'というわけではありません': 'bukan berarti selalu',
    'わけもなく': 'tanpa alasan jelas',
    'がたい': 'sulit secara batin', 'しがたい': 'sulit secara batin',
    'わすれがたい': 'sulit dilupakan', 'しんじがたい': 'sulit dipercaya',
    'きれない': 'tak sanggup selesai', 'きれません': 'tak sanggup selesai',
    'しきれない': 'tak sanggup selesai', 'しきれません': 'tak sanggup selesai',
    'よみきれません': 'tak habis dibaca',
    'げ': 'tampak berkesan', 'げな': 'tampak berkesan',
    'たのしげ': 'tampak gembira', 'うれしげ': 'tampak senang', 'ありげな': 'tampak ada / tampak memiliki',
    'まみれ': 'berlumuran',
    'づくめ': 'serba penuh',
    'ばかりだ': 'terus-menerus saja', 'ばかりです': 'terus-menerus saja',
    'べからず': 'dilarang keras', 'すべからず': 'dilarang keras melakukan',
    'ないものか': 'tidak bisakah ya', 'ないものでしょうか': 'tidak bisakah ya',
    'よくならないものでしょうか': 'tidak bisakah membaik', 'まもれないものでしょうか': 'tidak bisakah menjaga',
    'ならないものでしょうか': 'tidak bisakah menjadi', 'できないものでしょうか': 'tidak bisakah dilakukan',
    'ものではない': 'tidak sepantasnya', 'ものではありません': 'tidak sepantasnya',
    'ともかぎらない': 'belum tentu selalu', 'ともかぎりません': 'belum tentu selalu',
    'ないともかぎらない': 'bukan tidak mungkin', 'ないともかぎりません': 'bukan tidak mungkin',
    'でないともかぎりません': 'bukan tidak mungkin muncul',
    'おこさないともかぎりません': 'bukan tidak mungkin memicu',
    'ふらないともかぎりません': 'bukan tidak mungkin turun',
    'しないともかぎりません': 'bukan tidak mungkin',
    'あがらないともかぎりません': 'bukan tidak mungkin naik',
    'にこしたことはない': 'paling bagus memang', 'にこしたことはありません': 'paling bagus memang',
    'ところを': 'padahal sedang',
    'ところへ': 'tepat saat datang',
    'ところで': 'kalaupun tetap percuma',
    'ことなしに': 'tanpa melalui',
    'のみ': 'hanya semata (resmi)',
    'こそすれ': 'memang namun takkan',
    'をもって': 'dengan / terhitung mulai (resmi)',
    'にいたる': 'berujung pada', 'にいたりました': 'berujung pada', 'いたりました': 'berujung pada',
    'となると': 'kalau sudah menyangkut',
    'あきらめる': 'menyerah', 'あきらめます': 'menyerah', 'こえられません': 'tak bisa melewati',
    'みとめます': 'mengakui', 'された': 'di- (pasif lampau)',
    'じゅうに': 'dalam rentang / sebelum berakhir', 'いりませんか': 'tidakkah perlu', 'あらいます': 'mencuci',
    'により': 'karena / oleh / melalui (resmi)', 'どちらもあります': 'keduanya ada', 'どちらも': 'keduanya',
    'である': 'adalah (ragam resmi)', 'くわしく': 'secara rinci / mendetail',
    'みだす': 'mengacaukan / mengganggu', 'つながる': 'mengarah / terhubung ke',
    'あらわしがたい': 'sulit diungkapkan', 'ひじょうに': 'sangat, amat (resmi)',
}
# Bacaan kanji/ubahan tambahan untuk kegiatan Tokyo (dimuat sesudah kata Paw agar ejaan Paw tetap didahulukan).
READINGS = [
    ('先端', 'せんたん', 'ujung terdepan', 'cutting edge'),
    ('思い出して', 'おもいだして', 'mengingat kembali (bentuk te)', 'recall (te-form)'),
    ('拭く', 'ふく', 'mengelap (kain lap)', 'wipe'),
    ('耐え', 'たえ', 'bertahan / menahan', 'endure'),
    ('今夜', 'こんや', 'malam ini', 'tonight'),
    ('今朝', 'けさ', 'pagi ini', 'this morning'),
]


class TokyoKamus(YokohamaKamus):
    @contextmanager
    def active(self):
        added = []
        for jp, meaning in GRAMMAR.items():
            if jp not in core.DICT:
                core.DICT[jp] = {'kana': jp, 'romaji': core.romaji_of(jp), 'meaning': meaning, 'en': '',
                                 'item': None, 'pos': 'aux', 'form': 'base', 'gloss': False}
                added.append(jp)
        for jp, kana, romaji in NAMES:
            if jp not in core.DICT:
                core.DICT[jp] = {'kana': kana, 'romaji': romaji.lower(), 'meaning': romaji, 'en': romaji,
                                 'item': None, 'pos': 'name', 'form': 'base', 'gloss': False}
                added.append(jp)
        try:
            with super().active():
                added_readings = []
                for jp, kana, meaning, en in READINGS:
                    if jp not in core.DICT:
                        core.DICT[jp] = {'kana': kana, 'romaji': core.romaji_of(kana), 'meaning': meaning, 'en': en,
                                         'item': None, 'pos': 'x', 'form': 'base', 'gloss': False}
                        added_readings.append(jp)
                try:
                    yield self
                finally:
                    for jp in added_readings:
                        del core.DICT[jp]
        finally:
            for jp in added:
                del core.DICT[jp]


def build_activities(paws):
    """Obrolan dan cerita Tokyo, dalam urutan Paw."""
    from n2 import cerita_tokyo, obrolan_tokyo
    kamus = TokyoKamus(paws)
    with kamus.active():
        chats = [chat(kamus, *spec) for spec in obrolan_tokyo.CHATS]
        stories = [story(kamus, spec) for spec in cerita_tokyo.STORIES]
    if [c['unit'] for c in chats] != CHAT_PAWS:
        raise SystemExit(f'obrolan Tokyo harus di {CHAT_PAWS}')
    if [s['unit'] for s in stories] != STORY_PAWS:
        raise SystemExit(f'cerita Tokyo harus di {STORY_PAWS}')
    return kamus, chats, stories
