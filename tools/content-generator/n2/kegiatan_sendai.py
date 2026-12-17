"""Obrolan, cerita, surat, dan tiket Sendai yang langsung tersambung ke tahap Paw, sama seperti kota N3, Shizuoka,
Yokohama, dan Tokyo. Pemeriksaannya memakai kamus Paw di n2/kegiatan_tokyo.py (mewarisi TokyoKamus): tiap kalimat hanya
boleh memuat kata, pola, dan kanji yang sudah diajarkan sampai Paw pemicunya.

Ritme per tahap peta Paw sama dengan Tokyo: obrolan setelah Paw pertama tahap, cerita setelah Paw kedua, surat setelah
tahapnya selesai.
"""
from contextlib import contextmanager

import core
from n2.kegiatan_tokyo import TokyoKamus
from n3.kegiatan_osaka import chat, story

FIRST = 241
_LEGACY_LETTER_STAGES = [2, 3, 5, 6, 8, 9, 11, 12]
ACTIVITY_STAGES = list(range(1, 13))
# Tahap lama 82..89 (kartu kota Sendai, n2/kota_sendai.py) dipetakan berurutan ke tahap peta Paw yang punya kegiatan.
LETTER_STAGE = {
    **{82 + i: k for i, k in enumerate(_LEGACY_LETTER_STAGES)},
    **{11000 + k: k for k in ACTIVITY_STAGES if k not in _LEGACY_LETTER_STAGES},
}
CHAT_PAWS = [f'paw-{FIRST + 2 * (k - 1)}' for k in ACTIVITY_STAGES]
STORY_PAWS = [f'paw-{FIRST + 2 * (k - 1) + 1}' for k in ACTIVITY_STAGES]
LETTER_LIMIT = {sid: f'paw-{FIRST + 2 * k - 1}' for sid, k in LETTER_STAGE.items()}
# Nama tempat dan istilah khas Sendai yang belum ada di kamus Paw (dimuat sesudah kata Paw agar ejaan Paw tetap didahulukan).
NAMES = [
    ('じょうぜんじ', 'じょうぜんじ', 'Jozenji'),
    ('あおばどおり', 'あおばどおり', 'Aoba-dori'),
    ('だてまさむね', 'だてまさむね', 'Date Masamune'),
    ('ぎゅうタン', 'ぎゅうたん', 'Gyutan'),
    ('ずいほうでん', 'ずいほうでん', 'Zuihoden'),
    ('ずいがんじ', 'ずいがんじ', 'Zuiganji'),
    ('あきう', 'あきう', 'Akiu'),
    ('さくなみ', 'さくなみ', 'Sakunami'),
    ('ごだいどう', 'ごだいどう', 'Godaido'),
    ('いちばんちょう', 'いちばんちょう', 'Ichibancho'),
    ('おおさき', 'おおさき', 'Osaki'),
    ('せんだい', 'せんだい', 'Sendai'),
    ('みやぎ', 'みやぎ', 'Miyagi'),
    ('とうほく', 'とうほく', 'Tohoku'),
    ('あおば', 'あおば', 'Aoba'),
    ('ひろせがわ', 'ひろせがわ', 'Hirosegawa'),
    ('まつしま', 'まつしま', 'Matsushima'),
    ('ざおう', 'ざおう', 'Zao'),
    ('たなばた', 'たなばた', 'Tanabata'),
    ('ずんだ', 'ずんだ', 'Zunda'),
    ('こけし', 'こけし', 'Kokeshi'),
]
# Potongan tata bahasa Sendai tanpa butir sendiri (teks tetap templat Paw), selain yang sudah ada untuk N3 dan N2 awal.
GRAMMAR = {
    'というものは': 'yang namanya … itu',
    'といえども': 'sekalipun / walau', 'いえども': 'sekalipun / walau',
    'にいたっては': 'apalagi kalau soal', 'いたっては': 'apalagi kalau soal',
    'をきに': 'dengan … sebagai momentum',
    'ぬきで': 'tanpa menyertakan', 'ぬきでは': 'tanpa menyertakan', 'ぬきでも': 'walau tanpa',
    'ながらに': 'masih seperti dulu', 'ながらの': 'yang masih seperti dulu',
    'といってもいい': 'boleh dibilang', 'といってもいいです': 'boleh dibilang', 'といっても': 'meskipun dibilang',
    'というか': 'atau lebih tepatnya',
    'ということは': 'itu berarti',
    'をものともせず': 'tanpa gentar akan', 'をものともせずに': 'tanpa gentar akan',
    'ものともせず': 'tanpa gentar akan', 'ものともせずに': 'tanpa gentar akan',
    'にあたらない': 'tidak perlu sampai', 'にあたりません': 'tidak perlu sampai',
    'あたらない': 'tidak perlu sampai', 'あたりません': 'tidak perlu sampai',
    'するにあたらない': 'tidak perlu sampai', 'するにあたりません': 'tidak perlu sampai',
    'とあいまって': 'berpadu dengan', 'あいまって': 'berpadu dengan',
    'あけない': 'tidak membuka',
    'やまない': 'tidak reda',
    'かのうちに': 'belum lagi selesai, langsung',
    'のうちに': 'selagi / sebelum sempat',
    'そばから': 'baru saja …, langsung … lagi',
    'なり': 'begitu …, seketika itu juga',
    'にそくして': 'sesuai dengan / berdasar pada', 'にそくした': 'yang sesuai dengan',
    'そくして': 'sesuai dengan', 'そくした': 'yang sesuai dengan',
    'をはいけいに': 'berlatar belakang', 'をはいけいとして': 'berlatar belakang', 'はいけいに': 'berlatar belakang',
    'にさきんじて': 'mendahului / sebelum', 'さきんじて': 'mendahului / sebelum',
    'をふくめて': 'termasuk di dalamnya', 'をふくめ': 'termasuk', 'ふくめて': 'termasuk',
    'につづいて': 'menyusul / menyambung setelah', 'つづいて': 'menyusul / menyambung',
    'にひきつづき': 'melanjutkan / menyusul (resmi)', 'ひきつづき': 'melanjutkan / menyusul',
    'にことかかない': 'tidak pernah kekurangan', 'にことかきません': 'tidak pernah kekurangan',
    'ことかかない': 'tidak pernah kekurangan', 'ことかきません': 'tidak pernah kekurangan',
    'にしてはじめて': 'hanya oleh / saat … baru bisa',
    'てはかなわない': 'tak sanggup kalau sampai', 'てはかないません': 'tak sanggup kalau sampai',
    'ではかなわない': 'tak sanggup kalau sampai', 'ではかないません': 'tak sanggup kalau sampai',
    'かなわない': 'tak sanggup', 'かないません': 'tak sanggup',
    'とおす': 'terus … sampai selesai', 'とおします': 'terus … sampai selesai',
    'とおしました': 'telah menuntaskan sampai akhir', 'とおした': 'telah menuntaskan sampai akhir',
    'とおして': 'terus … sampai akhir',
    'やりとおす': 'menuntaskan sampai akhir', 'やりとおします': 'menuntaskan sampai akhir',
    'やりとおしました': 'telah menuntaskan sampai akhir',
    'よみとおす': 'membaca sampai tamat', 'よみとおします': 'membaca sampai tamat',
    'よみとおしました': 'telah membaca sampai tamat',
    'まもりとおす': 'menjaga teguh sampai akhir', 'まもりとおします': 'menjaga teguh sampai akhir',
    'まもりとおしました': 'telah menjaga teguh sampai akhir',
    'おえる': 'selesai mengerjakan', 'おえます': 'selesai mengerjakan',
    'おえました': 'telah selesai mengerjakan', 'おえた': 'telah selesai mengerjakan',
    'おえて': 'setelah selesai mengerjakan',
    'かきおえる': 'selesai menulis', 'かきおえました': 'telah selesai menulis',
    'よみおえる': 'selesai membaca', 'よみおえました': 'telah selesai membaca',
    'しらべおえる': 'selesai memeriksa', 'しらべおえました': 'telah selesai memeriksa',
    'つくりおえる': 'selesai membuat', 'つくりおえました': 'telah selesai membuat',
    'はかりおえる': 'selesai mengukur', 'はかりおえました': 'telah selesai mengukur',
    'しおえる': 'selesai melakukan', 'しおえました': 'telah selesai melakukan',
    'みおえる': 'selesai melihat', 'みおえました': 'telah selesai melihat',
    'たべおえる': 'selesai makan', 'たべおえました': 'telah selesai makan',
    'かえす': '… ulang / … kembali', 'かえします': '… ulang / … kembali',
    'かえしました': 'telah mengulang kembali', 'かえした': 'telah mengulang kembali',
    'かえして': 'mengulang kembali',
    'よみかえす': 'membaca ulang', 'よみかえします': 'membaca ulang', 'よみかえしました': 'telah membaca ulang',
    'みかえす': 'melihat kembali', 'みかえします': 'melihat kembali', 'みかえしました': 'telah melihat kembali',
    'ききかえす': 'menanyakan kembali', 'ききかえします': 'menanyakan kembali', 'ききかえしました': 'telah menanyakan kembali',
    'おもいかえす': 'mengenang kembali', 'おもいかえします': 'mengenang kembali', 'おもいかえしました': 'telah mengenang kembali',
    'せいぜい': 'paling banyak / mentok',
    'はたして': 'apakah benar-benar',
    'いかに': 'betapa / seberapa',
    'どうせ': 'toh / bagaimanapun juga',
    'せっかく': 'padahal sudah susah-susah',
    'けっして': 'tidak akan pernah',
    'とおもいきや': 'dikira …, ternyata malah', 'だとおもいきや': 'dikira …, ternyata malah',
    'おもいきや': 'dikira …, ternyata',
    'かといえば': 'kalau ditanya apakah',
    'とか': 'katanya / kabarnya', 'だとか': 'katanya / kabarnya',
    'ものとおもわれる': 'diperkirakan / diduga', 'ものとおもわれます': 'diperkirakan / diduga',
    'ものとおもわれました': 'diperkirakan (lampau)',
    'とおもわれる': 'diperkirakan / diduga', 'とおもわれます': 'diperkirakan / diduga',
    'ではあるまいか': 'bukankah mungkin', 'のではあるまいか': 'bukankah mungkin', 'あるまいか': 'bukankah mungkin',
    'ようでは': 'kalau terus-terusan begitu',
    'ないこともない': 'bukannya tidak bisa', 'ないこともありません': 'bukannya tidak bisa',
    'ないこともなかった': 'bukannya tidak mungkin (lampau)',
    'こともない': 'bukan tidak mungkin', 'こともありません': 'bukan tidak mungkin',
    'べきではない': 'sebaiknya tidak', 'べきではありません': 'sebaiknya tidak',
    'すべきではない': 'sebaiknya tidak melakukan', 'すべきではありません': 'sebaiknya tidak melakukan',
    'べきだ': 'sebaiknya', 'べきです': 'sebaiknya',
    'ほどだ': 'sampai-sampai', 'ほどです': 'sampai-sampai',
    'ほどだった': 'sampai-sampai (lampau)', 'ほどでした': 'sampai-sampai (lampau)',
    'ほどの': 'yang sampai-sampai',
    'となっては': 'kalau sudah menjadi', 'なっては': 'kalau sudah menjadi',
    'てまで': 'sampai rela … demi', 'でまで': 'sampai rela … demi',
    'てまでも': 'sampai rela … demi', 'でまでも': 'sampai rela … demi',
    'いかんで': 'tergantung pada', 'いかんでは': 'tergantung pada',
    'いかんによって': 'tergantung pada', 'のいかんで': 'tergantung pada',
    'にかえて': 'sebagai pengganti',
    'のかぎり': 'sepenuh / sekuat', 'のかぎりだ': 'sungguh sangat', 'のかぎりです': 'sungguh sangat',
    'それにしても': 'meski begitu / tetap saja',
}
# Bacaan kanji/ubahan tambahan untuk kegiatan Sendai (dimuat sesudah kata Paw agar ejaan Paw tetap didahulukan).
READINGS = [
    ('仙台駅', 'せんだいえき', 'Stasiun Sendai', 'Sendai Station'),
    ('青葉城', 'あおばじょう', 'Kastil Aoba', 'Aoba Castle'),
    ('松島湾', 'まつしまわん', 'Teluk Matsushima', 'Matsushima Bay'),
]


class SendaiKamus(TokyoKamus):
    @contextmanager
    def active(self):
        added = []
        for jp, meaning in GRAMMAR.items():
            if jp not in core.DICT:
                core.DICT[jp] = {'kana': jp, 'romaji': core.romaji_of(jp), 'meaning': meaning, 'en': '',
                                 'item': None, 'pos': 'aux', 'form': 'base', 'gloss': False}
                added.append(jp)
        try:
            with super().active():
                added_extra = []
                for jp, kana, romaji in NAMES:
                    if jp not in core.DICT:
                        core.DICT[jp] = {'kana': kana, 'romaji': romaji.lower(), 'meaning': romaji, 'en': romaji,
                                         'item': None, 'pos': 'name', 'form': 'base', 'gloss': False}
                        added_extra.append(jp)
                for jp, kana, meaning, en in READINGS:
                    if jp not in core.DICT:
                        core.DICT[jp] = {'kana': kana, 'romaji': core.romaji_of(kana), 'meaning': meaning, 'en': en,
                                         'item': None, 'pos': 'x', 'form': 'base', 'gloss': False}
                        added_extra.append(jp)
                try:
                    yield self
                finally:
                    for jp in added_extra:
                        del core.DICT[jp]
        finally:
            for jp in added:
                del core.DICT[jp]


def build_activities(paws):
    """Obrolan dan cerita Sendai, dalam urutan Paw."""
    from n2 import cerita_sendai, obrolan_sendai
    kamus = SendaiKamus(paws)
    with kamus.active():
        chats = [chat(kamus, *spec) for spec in obrolan_sendai.CHATS]
        stories = [story(kamus, spec) for spec in cerita_sendai.STORIES]
    if [c['unit'] for c in chats] != CHAT_PAWS:
        raise SystemExit(f'obrolan Sendai harus di {CHAT_PAWS}')
    if [s['unit'] for s in stories] != STORY_PAWS:
        raise SystemExit(f'cerita Sendai harus di {STORY_PAWS}')
    return kamus, chats, stories
