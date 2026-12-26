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


# Bacaan yang dipakai konten kalau MeCab memilih bacaan lain (私 ワタクシ, 日本 ニッポン, 明日 アス).
OTHER_READINGS = {'私': 'ワタシ', '日本': 'ニホン', '明日': 'アシタ', '一日': 'ツイタチ', '四人': 'ヨニン', '二十歳': 'ハタチ', '日': 'ビ',
                  '帆船': 'ハンセン', '御': 'オン', '蒸す': 'ムス', '入り': 'イリ', '開い': 'アイ'}


def read_words(source, kana):
    """(tulisan, bacaan, kelas kata) tiap kata di `source`, memakai bacaan lain yang cocok dengan `kana`."""
    out, pos = [], 0
    kana = jaconv.kata2hira(kana)
    for part in re.split(r'[、，。？！?!\s]+', source):
        # fugashi memakai ulang simpul tiap panggilan, jadi isi tiap kata disalin dulu.
        for surface, reading, pos1 in [(w.surface, w.feature.kana, w.feature.pos1) for w in tagger(part)] if part else []:
            other = OTHER_READINGS.get(surface)
            if other and not kana.startswith(jaconv.kata2hira(reading or ''), pos):
                reading = other
            out.append((surface, reading, pos1))
            pos += len(strip_punct(surface if reading in (None, '*') else reading))
    return out


def particle_offsets(source, kana, guard=False):
    """Posisi partikel は/へ di `kana` (tanpa tanda baca), atau None kalau penggalan tidak bisa dipercaya.

    Dengan `guard`, partikel dilewati kalau は/へ itu digabung dengan 1 sampai 3 potongan sesudahnya membentuk
    kata yang diawali は/へ (の/は/なし -> はなし), tanda MeCab salah memenggal kalimat kana."""
    tokens, pos = [], 0
    words = read_words(source, kana)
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
    texts, pairs = set(), {}

    def add(value):
        if KANJI.search(value) and len(value) < 160 and not re.search(r'[A-Za-z\\^]', value):
            texts.add(re.sub(r'[\[\]]', '', value))

    def walk(node):
        if isinstance(node, str):
            add(node)
        elif isinstance(node, dict):
            # Contoh yang menulis bacaannya sendiri tidak bergantung pada bacaan kanji pilihan MeCab.
            written = node.get('jp') or node.get('text')
            if isinstance(node.get('kana'), str) and isinstance(written, str) and KANJI.search(written):
                pairs.setdefault(jaconv.kata2hira(strip_punct(node['kana'])), []).append(written)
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
        if kana:
            found.setdefault(kana, []).append(text)
    for kana, written in pairs.items():
        for text in written:
            if text not in found.setdefault(kana, []) and text.rstrip('。？') not in MISREAD:
                found[kana].append(text)
    return found


# Kalimat yang di konten hanya ada dalam kana (Paw awal): tulisan kanjinya supaya pemenggalannya tidak menebak.
SPELLED = {
    'あしたはしごとじゃないです': '明日は仕事じゃないです',
    'あしたまでにほんをかえさなければなりません': '明日までに本を返さなければなりません',
    'あなたはりゅうがくせいじゃないです': 'あなたは留学生じゃないです',
    'あなたはりゅうがくせいです': 'あなたは留学生です',
    'あのラーメンはたかいです': 'あのラーメンは高いです',
    'あるいていくつもりです': '歩いて行くつもりです',
    'いろはなんですか。あおです': '色は何ですか。青です',
    'いろはなんですか。くろです': '色は何ですか。黒です',
    'うちうみのなみはこじまとあいまってきれいです': '内海の波は小島とあいまってきれいです',
    'えんぴつはここです': '鉛筆はここです',
    'おすすめはなんですか': 'おすすめは何ですか',
    'おとうとはろくさいです。いもうとはさんさいです': '弟は六歳です。妹は三歳です',
    'おみやげはなにがいいですか': 'お土産は何がいいですか',
    'かぎはさんばんです': '鍵は三番です',
    'かんさいのだしはかんとうほどこくないです': '関西のだしは関東ほど濃くないです',
    'キムさんもがくせいです': 'キムさんも学生です',
    'きょうはめがいたいです。きょうはおなかがいたいです': '今日は目が痛いです。今日はお腹が痛いです',
    'きょうはおなかがいたいです。きょうはめがいたいです': '今日はお腹が痛いです。今日は目が痛いです',
    'げつようびはしちじにおきます': '月曜日は七時に起きます',
    'こうみんかんはにちようびいがいあいています': '公民館は日曜日以外開いています',
    'こちらはたなかさんです': 'こちらは田中さんです',
    'このかばんはかるそうです': 'このかばんは軽そうです',
    'このカレーはからくないです': 'このカレーは辛くないです',
    'このふくろはかるそうです': 'この袋は軽そうです',
    'このくるまはたかいです': 'この車は高いです',
    'このことばのいみはなんですか。このことばのいみがわかります': 'この言葉の意味は何ですか。この言葉の意味が分かります',
    'このデパートはたかいです': 'このデパートは高いです',
    'このはなはきれいです': 'この花はきれいです',
    'このはんせんはおろか、ボートにものれません': 'この帆船はおろか、ボートにも乗れません',
    'これはななばんです': 'これは七番です',
    'これはなんですか。それはえんぴつです': 'これは何ですか。それは鉛筆です',
    'コンビニはここですか': 'コンビニは此処ですか',
    'じてんしゃはここです': '自転車はここです',
    'じゅっぷんかかります': '十分かかります',
    'しゅみはなんですか。わたしのしゅみはきってをあつめることです': '趣味は何ですか。私の趣味は切手を集めることです',
    'しょくざいはもとより、むすかやくかもたいせつです': '食材はもとより、蒸すか焼くかも大切です',
    'すっぱいジャムよりあまいジャムがきにいりました': '酸っぱいジャムより甘いジャムが気に入りました',
    'すみません、あれはなんですか': 'すみません、あれは何ですか',
    'すみません、これはなんですか': 'すみません、これは何ですか',
    'すんぷはしせきとしてのかちがあります': '駿府は史跡としての価値があります',
    'それはなんですか。これはじしょです': 'それは何ですか。これは辞書です',
    'ともだちもがくせいです': '友達も学生です',
    'どようびにおおやさんとけいやくするよていです': '土曜日に大家さんと契約する予定です',
    'どようびにかいゆうかんへいくつもりでした': '土曜日に海遊館へ行くつもりでした',
    'にちようびいがいは、まいにちはいたつがあります': '日曜日以外は、毎日配達があります',
    'はははあしたあめだといいました': '母は明日雨だと言いました',
    'びょういんはここじゃないです': '病院はここじゃないです',
    'プレゼントはなにがいいですか': 'プレゼントは何がいいですか',
    'まいしゅうどようびははたらきます': '毎週土曜日は働きます',
    'まいにちくすりをのまなければなりません。あしたまでにほんをかえさなければなりません': '毎日薬を飲まなければなりません。明日までに本を返さなければなりません',
    'めんせつにあたって、おんしゃについてしらべました': '面接にあたって、御社について調べました',
    'リナさんはわたしのともだちです。ともだちもがくせいです': 'リナさんは私の友達です。友達も学生です',
    'わたしのかいしゃはここです': '私の会社はここです',
    'かぜをひかないようにあつぎをします': '風邪を引かないように厚着をします',
    'かんりにんはきょういるはずです': '管理人は今日いるはずです',
    'かんりにんしかいません': '管理人しかいません',
    'くじょうにたいしてはやくへんじをするべきです': '苦情に対して早く返事をするべきです',
    'くろいペンでなまえとじゅうしょをきにゅうしました': '黒いペンで名前と住所を記入しました',
    'わたしのペットはねこです': '私のペットは猫です',
    'わたしはりゅうがくせいじゃないです': '私は留学生じゃないです',
    'わたしはりゅうがくせいです': '私は留学生です',
}
WRITTEN = written_sentences()
for spelled_kana, spelled_text in SPELLED.items():
    WRITTEN[jaconv.kata2hira(strip_punct(spelled_kana))] = [spelled_text]


def written_offsets(kana):
    """Posisi partikel menurut kalimat berkanji dengan bacaan yang sama; None kalau tidak ada atau tidak sepakat."""
    options = {tuple(offsets) for text in WRITTEN.get(kana, [])
               if (offsets := particle_offsets(text, kana)) is not None}
    return list(options.pop()) if len(options) == 1 else None


def _endings():
    """Potongan akhir kalimat berkanji (sesudah rumpang soal isian) -> kalimat utuhnya."""
    found = {}
    for kana in WRITTEN:
        for start, char in enumerate(kana):
            if start and char in 'はへ' and len(kana) - start > 2:
                found.setdefault(kana[start:], []).append((kana, start))
    return found


ENDINGS = _endings()


def ending_offsets(kana):
    """Partikel di potongan yang diawali は/へ (はどこですか, へいきます), dibaca dari kalimat berkanji yang memuatnya."""
    options = set()
    for whole, start in ENDINGS.get(kana, []):
        offsets = written_offsets(whole)
        if offsets is not None:
            options.add(tuple(o - start for o in offsets if o >= start))
    return list(options.pop()) if len(options) == 1 else None


# Kata yang di kalimat kana saja dipenggal MeCab tepat di は-nya.
WHOLE_WORDS = ('たくはいびん', 'すなはま', 'まいにちはいたつ', 'もはやい')
# Partikel は yang ikut tergabung ke kata sesudahnya (静岡は町 dikira はま, 日本語は役に dikira はやく).
SURE_TOPICS = re.compile(
    'わけにはい|すんぷはし|しずおかはまち|おおさかはやちん|しんかんはらい|きょうはちしつ|きょうはめが|わたしはねて|'
    'にほんごはやくに|すこしはれいがい|いろはなん')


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
えきのあたりわこんでいるみたいです
まつりのひわこんでいるにきまっています
""".split()


def fold(kana):
    return kana.translate(str.maketrans('わえを', 'はへお'))


CHECKED_BY_KANA = {fold(line): line for line in CHECKED}


def checked_reading(entry, base):
    line = CHECKED_BY_KANA.get(fold(strip_punct(base))) or CHECKED_BY_KANA.get(fold(strip_punct(entry['text'])))
    if not line or len(line) != len(strip_punct(entry['text'])):
        return None
    text = entry['text']
    if entry.get('slow'):
        written = strip_punct(text)
        text = close_particles(text, {n for n, sound in enumerate(line) if sound in 'わえ' and written[n] in 'はへ'})
    letters_left = iter(line)
    out = []
    for ch in text:
        if not strip_punct(ch):
            out.append(ch)
            continue
        sound = next(letters_left)
        out.append(sound if sound in 'はへわえ' else ch)
    return ''.join(out)


# Kata yang menempel ke kata sebelumnya, jadi tidak diberi jeda di depannya.
ATTACHED = ('助詞', '助動詞', '接尾辞', '補助記号')


# じゃない satu ungkapan, jadi tidak ada jeda sebelum ない.
NOT_COPULA = re.compile(r'(?<=じゃ)な[いかく]')
# Penggalan yang ditempel ke kata sebelumnya walau kalimatnya tidak punya tulisan kanji.
TAIL = re.compile(r'、(?=(?:よ|ね|な|や|だ|だっけ|らしいです|でしょう|かもしれません)(?:[、，。？！]|$))')
# Sama dengan SLOW_MORAE di src/domain/slowSpeech.ts: sampai sepanjang ini dieja per suku kata.
SPELLED_MORAE = 8


def word_starts(source, kana):
    """(awal setiap kata, awal kata yang boleh didahului jeda) di `kana`, atau None kalau penggalannya tidak cocok."""
    inside, starts, pos, previous = set(), set(), 0, None
    for surface, reading, pos1 in read_words(source, kana):
        if reading in (None, '*'):
            if not re.fullmatch(r'[ぁ-ゖァ-ヺー]+', surface):
                return None
            reading = surface
        inside.add(pos)
        if pos1 not in ATTACHED and previous != '接頭辞' and not NOT_COPULA.match(kana, pos):
            starts.add(pos)
        pos += len(strip_punct(reading))
        previous = pos1
    inside.add(pos)
    starts.add(pos)
    return (inside, starts) if pos == len(kana) else None


def spelled(entry, base):
    """Kana seperti ditulis di kalimat aslinya: versi pelan sudah menulis を sebagai お, jadi tidak bisa dicocokkan."""
    kana, source = strip_punct(entry['text']), strip_punct(base)
    return source if entry.get('slow') and not KANJI.search(source) and len(source) == len(kana) else kana


def slow_pauses(entry, base):
    """Versi pelan tanpa jeda di tengah kata: しょくざ、い menjadi しょくざい. Kata pendek yang memang dieja per suku
    kata (く、る、ま) dan kalimat yang semua jedanya sudah di antara kata tidak berubah."""
    text = entry['text']
    kana = spelled(entry, base)
    if len(re.sub('[ゃゅょぁぃぅぇぉャュョァィゥェォー]', '', kana)) <= SPELLED_MORAE:
        return text
    sources = [base] if KANJI.search(base) else WRITTEN.get(jaconv.kata2hira(kana), [])
    found = [words for source in sources if (words := word_starts(source, kana))]
    sure = bool(found)
    found = found or [word_starts(base, kana)]
    if found[0] is None:
        return text
    starts = set.intersection(*(w[1] for w in found))
    starts -= {n for n, char in enumerate(kana) if char in 'んっーゃゅょッンャュョ'}
    at, pauses = 0, []
    for ch in text:
        if ch == '、':
            pauses.append(at)
        at += len(strip_punct(ch))
    if all(pause in starts for pause in pauses):
        return text
    # Tanpa tulisan kanji, penggalan MeCab sendiri bisa keliru: jedanya hanya diganti kalau jatuh di tengah kata.
    if not sure and all(pause in found[0][0] for pause in pauses):
        return TAIL.sub('', text)
    # Jeda yang jatuh di tengah kata atau di depan partikel pindah ke awal kata berikutnya.
    out, at, waiting = [], 0, False
    for ch in text:
        if ch == '、':
            waiting = waiting or at not in starts
            if at in starts:
                out.append(ch)
                waiting = False
            continue
        if not strip_punct(ch):
            waiting = False
        elif waiting and at in starts:
            out.append('、')
            waiting = False
        out.append(ch)
        at += len(strip_punct(ch))
    return ''.join(out)


def close_particles(text, marks):
    """Versi pelan: partikel yang jatuh di awal penggalan (すんぷ、はし、せき) ditempel ke kata sebelumnya (すんぷは、しせき)."""
    chunks, index = text.split('、'), 0
    for n, chunk in enumerate(chunks):
        size = len(strip_punct(chunk))
        if n and size > 1 and index in marks and chunk[0] in 'はへ' and chunks[n - 1]:
            chunks[n - 1] += chunk[0]
            chunks[n] = chunk[1:]
            if n + 1 < len(chunks) and not re.search(r'[はへをがにもで]$', chunk):
                chunks[n + 1] = chunks[n] + chunks[n + 1]
                chunks[n] = ''
        index += size
    return '、'.join(chunk for chunk in chunks if chunk)


def decide(entry):
    if entry.get('speaker') == 'kana':
        return None
    lines = entry['text'].split('\n')
    if len(lines) > 1 and not entry.get('slow') and not checked_reading(entry, entry['text']):
        # Dialog dibaca per kalimat, supaya tiap kalimatnya sama dengan klipnya sendiri (はははまいあさ…).
        return '\n'.join(decide({**entry, 'key': re.sub(r'[。？！]+$', '', line), 'text': line}) or line
                         for line in lines)
    key = entry['key']
    base = key.split('slow:', 1)[1] if key.startswith('slow:') else key
    base = base.split('|', 1)[1] if '|' in base else base
    checked = checked_reading(entry, base)
    if checked:
        return checked
    text = slow_pauses(entry, base) if entry.get('slow') else entry['text']
    kana = spelled(entry, base)
    if not re.search(r'[はへ]', strip_punct(text)):
        return text if text != entry['text'] else None
    offsets = None
    if re.search(r'[一-龯々]', base):
        offsets = particle_offsets(base, kana)
    if offsets is None:
        offsets = written_offsets(jaconv.kata2hira(kana))
    if offsets is None and kana[0] in 'はへ':
        offsets = ending_offsets(jaconv.kata2hira(kana))
    if offsets is None:
        source = base if entry.get('slow') and not KANJI.search(base) else text
        offsets = particle_offsets(source, kana, guard=True) or []
    offsets = sorted({*offsets, *(m.start() + m.group().rindex('は') for m in SURE_TOPICS.finditer(kana))})
    # Partikel tidak pernah diikuti ん, っ, ー, atau huruf kecil (はんめん, はっけん), dan はまなこ nama danau.
    offsets = [o for o in offsets if strip_punct(text)[o] in 'はへ' and not re.match(r'.(?:[んっゃゅょーぁぃぅぇぉ]|まなこ|たら[かきくけこい])', kana[o:])
               and not inside_word(kana, o)]
    if not offsets:
        return text if text != entry['text'] else None
    marks = set(offsets)
    if entry.get('slow'):
        text = close_particles(text, marks)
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
