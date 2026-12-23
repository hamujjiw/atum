"""Partikel は/へ untuk suara Azure.

Azure membaca huruf は/へ apa adanya ("ha"/"he") kalau salah memenggal kalimat hiragana (これはじしょです).
Skrip ini menandai setiap partikel は/へ di scripts/voice/texts.json dengan MeCab (fugashi + unidic-lite) dan
menulis scripts/voice/particles.json: teks yang dikirim -> teks dengan partikel ditulis わ/え. Teks tampilan dan
kunci klip tidak berubah; shared.mjs memakai peta ini saat membuat SSML.

Cara pakai: pip install fugashi unidic-lite jaconv, lalu
  node scripts/voice/texts.mjs && python3 tools/voice/particles.py
Kalimat berkanji dibaca dari kanjinya (bacaan MeCab harus sama persis dengan bacaan kana). Kalimat kana saja
dipenggal dari kananya, dan partikel dilewati kalau sesudahnya bisa dibaca sebagai kata yang diawali は/へ
(はな, へや) supaya kata tidak ikut berubah.
"""
import glob
import json
import re
import sys

import fugashi
import jaconv

PUNCT = re.compile(r'[、，。？！?!\s・「」『』（）()…ー〜～]')
tagger = fugashi.Tagger()


def letters(text):
    return ''.join(ch for ch in text if not PUNCT.match(ch) or ch == 'ー')


def strip_punct(text):
    return ''.join(ch for ch in text if not re.match(r'[、，。？！?!\s・「」『』（）()…〜～]', ch))


def vocab():
    words = set()
    for path in glob.glob('content/paw-*.json') + glob.glob('content/kotoba*.json') + ['content/items.json']:
        try:
            data = json.load(open(path, encoding='utf8'))
        except (OSError, ValueError):
            continue

        def walk(node):
            if isinstance(node, dict):
                for field in ('jp', 'kana', 'audioText', 'reading'):
                    value = node.get(field)
                    if isinstance(value, str):
                        kana = jaconv.kata2hira(value)
                        if re.fullmatch(r'[ぁ-ゖー]{2,}', kana) and kana[0] in 'はへ':
                            words.add(kana)
                for value in node.values():
                    walk(value)
            elif isinstance(node, list):
                for value in node:
                    walk(value)

        walk(data)
    return words


VOCAB_SET = vocab()


def particle_offsets(source, kana, guard=False):
    """Posisi partikel は/へ di `kana` (tanpa tanda baca), atau None kalau penggalan tidak bisa dipercaya.

    Dengan `guard`, partikel dilewati kalau は/へ itu digabung dengan 1 sampai 3 potongan sesudahnya membentuk
    kata yang diawali は/へ (の/は/なし -> はなし), tanda MeCab salah memenggal kalimat kana."""
    tokens, pos = [], 0
    # fugashi memakai ulang simpul tiap panggilan, jadi isi tiap kata disalin sebelum memanggil tagger lagi.
    words = [(w.surface, w.feature.kana, w.feature.pos1)
             for part in re.split(r'[、，。？！?!\s]+', source) if part for w in list(tagger(part))]
    for surface, reading, pos1 in words:
        if reading in (None, '*'):
            if re.fullmatch(r'[ぁ-ゖァ-ヺー]+', surface):
                reading = surface
            elif not surface.strip() or re.fullmatch(r'[、，。？！?!・「」『』（）()…〜～]+', surface):
                continue
            else:
                return None
        hira = jaconv.kata2hira(reading)
        if hira:
            tokens.append((pos, hira, pos1 == '助詞' and surface in ('は', 'へ')))
            pos += len(hira)
    if pos != len(kana):
        return None
    offsets = []
    for index, (start, hira, particle) in enumerate(tokens):
        if not particle or start == 0:
            continue
        if guard:
            joined, fake = hira, False
            for _, nxt, _ in tokens[index + 1:index + 4]:
                joined += nxt
                if len(joined) >= 3 and joined in VOCAB_SET:
                    fake = True
                    break
            if fake:
                continue
        offsets.append(start)
    return offsets


KANJI = re.compile(r'[一-龯々]')
# Kalimat berkanji yang sengaja tidak dipakai sebagai rujukan karena MeCab salah memenggalnya.
MISREAD = {'この本はじしょです', '他の予定はさておき、まずあさくさへ行きます'}


def written_sentences():
    """Bacaan kana -> kalimat berkanji di content/, supaya klip kana ikut penggalan kalimat aslinya."""
    texts = set()

    def add(value):
        if KANJI.search(value) and len(value) < 160 and not re.search(r'[A-Za-z\\^]', value):
            texts.add(re.sub(r'[\[\]]', '', value))

    def walk(node):
        if isinstance(node, str):
            add(node)
        elif isinstance(node, dict):
            for value in node.values():
                walk(value)
        elif isinstance(node, list):
            if node and all(isinstance(value, str) for value in node):
                add(''.join(node))
            for value in node:
                walk(value)

    for path in sorted(glob.glob('content/*.json') + glob.glob('content/units/*.json')
                       + glob.glob('content/exams/*.json')):
        walk(json.load(open(path, encoding='utf8')))
    found = {}
    for text in sorted(texts):
        if text.rstrip('。？') in MISREAD:
            continue
        kana = ''.join(
            jaconv.kata2hira(w.surface if w.feature.kana in (None, '*') else w.feature.kana)
            for part in re.split(r'[、，。？！?!\s「」『』・…〜～]+', text) if part for w in tagger(part))
        if re.search(r'[はへ]', kana):
            found.setdefault(kana, []).append(text)
    return found


WRITTEN = written_sentences()


def written_offsets(kana):
    """Posisi partikel menurut kalimat berkanji dengan bacaan yang sama; None kalau tidak ada atau tidak sepakat."""
    options = {tuple(offsets) for text in WRITTEN.get(kana, [])
               if (offsets := particle_offsets(text, kana)) is not None}
    return list(options.pop()) if len(options) == 1 else None


# Kata yang di kalimat kana saja dipenggal MeCab tepat di は-nya.
WHOLE_WORDS = ('たくはいびん', 'すなはま')


def inside_word(kana, offset):
    return any(start < offset < start + len(word) for word in WHOLE_WORDS
               for start in (m.start() for m in re.finditer(word, kana)))


# Kalimat yang penggalannya diperiksa satu per satu karena suara normal dan pelannya pernah berbeda. は/へ yang
# tertulis di sini tetap dibaca "ha"/"he"; わ/え di posisi は/へ aslinya adalah partikel. Berlaku untuk kedua versi.
CHECKED = """
あまいもののせいかはがいたいです
あるいわ
バスあるいわでんしゃでかいしゃにかよいます
もしくわ
でんわもしくわメールでれんらくしてください
いまわねているばあいでわありません
えいごわいろいろなくにではなされています
おとうとわいやいやへやをそうじしています
おもいにもつをかたにかついではこびました
おもいはこわもちにくいです
かぎわさんばんです
きっぷをわすれたばかりにげきじょうにはいれませんでした
いいえきっぷをわすれたばかりにげきじょうにはいれませんでした
いいえじかんをまちがえたばかりにげきじょうにはいれませんでした
くつのままはいってもいいですか
いいえくつのままはいってもいいですか
きょうわめがいたいですきょうわおなかがいたいです
ことばにかえてきれいなはなをわたします
こどもがははのてをしっかりにぎっています
こどものときまいにちへやをかたづけさせられました
このかばんわかるそうです
このはこわかるいしもちやすいです
このふくろわかるそうです
このふるいはしわつよいかぜにもまけないとくべつなこうぞうになっています
このへやわしずかできれいです
このへやわせまいですがあかるいです
さぎょうにわぐんてがひつようです
さんかひわいくらですか
じゅうにじまでわねません
すんぷわしゅくばとしてのれきしがあります
そのはこわおもそうです
てんちょうわスタッフにはこをはこばせました
とうきょうにくらべておおさかわやちんがやすいです
なつやすみになおしまえいこうとおもっています
ははわあしたあめだといいました
ははわせんせいです
ははわわたしにへやをそうじさせました
よるわベランダではなさないでほしいです
かいぎでじゆうにはつげんしてください
しけんのまえにははがわたしをはげましてくれました
あしたわあめがふらないと思いません
あしたわあめがふると思いません
あなたルールのうえでわけんにんわもんだいがありませんね
あめのひわどうしますか
あめのひわバスにのります
いいえかおいろわきのうみました
いいですねじゃあささかまわやめてこけしとずんだのおかしにします
いいですねははわはながすきですからはなたばをあげます
いええかえる時スーパーえいきます
いろわきにいりましたがすこしおおきすぎます
おかいけいわにせんえんです
かえりたいんですがこんかいわやめておきますらいげつのしけんのじゅんびがいそがしくて
きょうわめがいたいです
きょうをもってとうきょうのこうぎわ終了します
きょうを限りによこはまのしごとわ終わりです
この箱わおもすぎますからもちやすい方にします
この箱わ軽すぎますからおもい方にします
この箱わ重すぎるのでもちにくい方にします
すみませんこれわさんばんですか
そのはなしわ嘘にきまっています
そのはなしわ嘘に決まっています
ただいまつよいかぜのえいきょうでこのきゅうこうれっしゃわやくじゅっぷんおくれています
たびじわかならずしも楽でわありません
ちちとははわふくおかです
ちちわかいしゃいんです
とくがわのもとですんぷわにぎやかになりました
なごやの事わわすれまい
なごやの事わわすれるまい
わははにへやをそうじさせられました
ははわにほんじんじゃないです
ははわわたしにへやをそうじさせました
へやのいふくわかったきりいちどもきていません
わたしにとって大阪わとくべつなまちです
わたしにとって大阪わとくべつな街です
ロッカーわさんばんです
大阪えひっこすことにしました
大阪え引越すことにしました
大阪にきたからにわたこやきをたべたいです
大阪にきたからにわたこ焼きをたべたいです
""".split()


def fold(kana):
    return kana.translate(str.maketrans('わえを', 'はへお'))


CHECKED_BY_KANA = {fold(line): line for line in CHECKED}


def checked_reading(entry, base):
    line = CHECKED_BY_KANA.get(fold(strip_punct(base))) or CHECKED_BY_KANA.get(fold(strip_punct(entry['text'])))
    if not line or len(line) != len(strip_punct(entry['text'])):
        return None
    letters_left = iter(line)
    out = []
    for ch in entry['text']:
        if not strip_punct(ch):
            out.append(ch)
            continue
        sound = next(letters_left)
        out.append(sound if sound in 'はへわえ' else ch)
    return ''.join(out)


def decide(entry):
    if entry.get('speaker') == 'kana':
        return None
    key = entry['key']
    base = key.split('slow:', 1)[1] if key.startswith('slow:') else key
    base = base.split('|', 1)[1] if '|' in base else base
    checked = checked_reading(entry, base)
    if checked:
        return checked
    text = entry['text']
    kana = strip_punct(text)
    if not re.search(r'[はへ]', kana):
        return None
    offsets = None
    if re.search(r'[一-龯々]', base):
        offsets = particle_offsets(base, kana)
    if offsets is None:
        offsets = written_offsets(jaconv.kata2hira(kana))
    if offsets is None:
        source = text.replace('、', '') if entry.get('slow') else text
        offsets = particle_offsets(source, kana, guard=True) or []
    # Partikel tidak pernah diikuti ん, っ, ー, atau huruf kecil (はんめん, はっけん), dan はまなこ nama danau.
    offsets = [o for o in offsets if kana[o] in 'はへ' and not re.match(r'.(?:[んっゃゅょーぁぃぅぇぉ]|まなこ)', kana[o:])
               and not inside_word(kana, o)]
    if not offsets:
        return None
    marks = set(offsets)
    out, index = [], 0
    for ch in text:
        if re.match(r'[、，。？！?!\s・「」『』（）()…〜～]', ch):
            out.append(ch)
            continue
        out.append({'は': 'わ', 'へ': 'え'}[ch] if index in marks else ch)
        index += 1
    return ''.join(out)


def main():
    entries = json.load(open('scripts/voice/texts.json', encoding='utf8'))
    result = {}
    for entry in entries:
        sent = decide(entry)
        if sent and sent != entry['text']:
            result[entry['text']] = sent
    json.dump(dict(sorted(result.items())), open('scripts/voice/particles.json', 'w', encoding='utf8'),
              ensure_ascii=False, indent=0)
    print(f'{len(result)} teks dengan partikel は/へ dikirim sebagai わ/え', file=sys.stderr)


if __name__ == '__main__':
    main()
