"""Katalog resmi 96 kanji N4 Kota 4 (Kobe) untuk paw-53 sampai paw-68.

Meniru pola ``tools/content-generator/n4/kanji_okayama.py`` dan ``n5/kanji.py``:
- Tepat 6 kanji baru per paw (16 paw x 6 = 96 kanji unik).
- 0 duplikasi internal, 0 bentrok dengan 100 kanji N5 di ``n5/kanji.py``,
  dan 0 bentrok dengan 96 kanji N4 Okayama (paw-37 s.d. paw-52).
- Total kumulatif N5 (100) + Okayama (96) + Kobe (96) = 292 kanji unik JLPT N5+N4.
- Seluruh kata pembawa selaras 100% dengan ``docs/Pemetaan_Kobe_N4_atum.md``.
"""
import os
import re

from n5.kanji import taught_by as n5_taught_by

try:
    from n4.kanji_okayama import taught_by as _okayama_taught_by_mod
except ImportError:
    _okayama_taught_by_mod = None

PAW_START = 53
PAW_END = 68
KANJI_PER_PAW = 6

# paw | kanji | on | kun | arti ID | arti EN | kata pembawa | kana | arti kata ID | arti kata EN
_DATA = """
53|住|ジュウ|す.む・す.まう|tinggal; bermukim|live, dwell|住む|すむ|tinggal|live, reside
53|家|カ・ケ|いえ・や|rumah; keluarga|house; family|家|いえ|rumah|house, home
53|部|ブ||bagian; kamar|section; room|部屋|へや|kamar|room
53|屋|オク|や|atap; toko; kamar|roof; shop; room|部屋|へや|kamar|room
53|建|ケン・コン|た.てる・た.つ|membangun|build|建物|たてもの|bangunan|building
53|町|チョウ|まち|kota kecil; kawasan|town|町|まち|kota kecil; lingkungan|town, neighborhood
54|所|ショ|ところ|tempat; alamat|place|住所|じゅうしょ|alamat|address
54|地|チ・ジ||tanah; bumi|ground, earth|地下|ちか|bawah tanah|basement, underground
54|場|ジョウ|ば|tempat; lokasi|place, spot|場所|ばしょ|tempat; lokasi|place, location
54|公|コウ|おおやけ|umum; publik|public|公園|こうえん|taman umum|park
54|捨|シャ|す.てる|membuang|throw away|捨てる|すてる|membuang|throw away, discard
54|守|シュ・ス|まも.る・もり|menjaga; mematuhi|protect; obey|守る|まもる|menjaga; mematuhi|protect, follow (rules)
55|貸|タイ|か.す|meminjamkan|lend|貸す|かす|meminjamkan|lend
55|借|シャク|か.りる|meminjam|borrow|借りる|かりる|meminjam|borrow
55|返|ヘン|かえ.す・かえ.る|mengembalikan|return|返す|かえす|mengembalikan|return, give back
55|伝|デン|つた.える・つた.わる|menyampaikan|convey, tell|伝える|つたえる|menyampaikan|convey, pass on
55|隣|リン|となり・とな.る|sebelah; tetangga|next door, neighbor|隣|となり|sebelah; tetangga|next door, neighbor
55|親|シン|おや・した.しい|orang tua; akrab|parent; intimate|親|おや|orang tua|parent
56|荷|カ|に|muatan; paket|luggage, parcel|荷物|にもつ|barang bawaan; paket|luggage, parcel
56|遅|チ|おく.れる・おそ.い|terlambat; lambat|late, slow|遅れる|おくれる|terlambat|be late
56|違|イ|ちが.う・ちが.える|berbeda; salah|differ; mistake|間違える|まちがえる|salah; keliru|make a mistake
56|必|ヒツ|かなら.ず|pasti; wajib|inevitably, certainly|必ず|かならず|pasti; selalu|without fail, certainly
56|思|シ|おも.う|berpikir; merasa|think, feel|思う|おもう|berpikir; merasa|think, feel
56|方|ホウ|かた|arah; cara; orang (sopan)|direction; way; person|作り方|つくりかた|cara membuat|how to make
57|冷|レイ|つめ.たい・ひ.える・さ.める|dingin; mendingin|cold, chill|冷たい|つめたい|dingin (disentuh)|cold (to the touch)
57|温|オン|あたた.かい・あたた.める|hangat|warm|温かい|あたたかい|hangat|warm
57|消|ショウ|き.える・け.す|mematikan; padam|extinguish, turn off|消す|けす|mematikan; menghapus|turn off, erase
57|寝|シン|ね.る・ね.かす|tidur; berbaring|sleep, lie down|寝る|ねる|tidur|sleep, go to bed
57|窓|ソウ|まど|jendela|window|窓|まど|jendela|window
57|昼|チュウ|ひる|siang hari|noon, daytime|昼|ひる|siang hari|daytime, noon
58|医|イ||medis; dokter|medicine, doctor|医者|いしゃ|dokter|doctor
58|者|シャ|もの|orang (profesi)|person, someone|医者|いしゃ|dokter|doctor
58|痛|ツウ|いた.い・いた.む|sakit; nyeri|pain, ache|痛い|いたい|sakit; nyeri|painful, sore
58|悪|アク・オ|わる.い|buruk; jahat|bad, ill|悪い|わるい|buruk; tidak enak|bad
58|元|ゲン・ガン|もと|asal; sehat|origin; vitality|元気|げんき|sehat; bersemangat|healthy, energetic
58|心|シン|こころ|hati; pikiran|heart, mind|心|こころ|hati; perasaan|heart, mind
59|海|カイ|うみ|laut|sea, ocean|海|うみ|laut|sea, ocean
59|港|コウ|みなと|pelabuhan|harbor, port|港|みなと|pelabuhan|port, harbor
59|景|ケイ||pemandangan; suasana|scenery, view|景色|けしき|pemandangan|scenery, view
59|色|ショク・シキ|いろ|warna|color|景色|けしき|pemandangan|scenery, view
59|登|トウ・ト|のぼ.る|mendaki; naik|climb, ascend|登る|のぼる|mendaki|climb
59|寒|カン|さむ.い|dingin (cuaca)|cold (weather)|寒い|さむい|dingin (cuaca)|cold (weather)
60|暑|ショ|あつ.い|panas (cuaca)|hot (weather)|暑い|あつい|panas (cuaca)|hot (weather)
60|続|ゾク|つづ.く・つづ.ける|berlanjut; meneruskan|continue|続ける|つづける|melanjutkan|continue
60|変|ヘン|か.わる・か.える|berubah; aneh|change; strange|変わる|かわる|berubah|change
60|動|ドウ|うご.く・うご.かす|bergerak|move|動く|うごく|bergerak|move
60|暗|アン|くら.い|gelap|dark|暗い|くらい|gelap|dark
60|止|シ|と.まる・と.める・や.む|berhenti; reda|stop, cease|止む|やむ|reda (hujan/angin)|stop, let up (rain)
61|案|アン||rencana; panduan|plan, guide|案内|あんない|panduan; informasi|guide, guidance
61|内|ナイ・ダイ|うち|dalam; bagian dalam|inside, within|案内|あんない|panduan; informasi|guide, guidance
61|定|テイ・ジョウ|さだ.める・さだ.まる|menetapkan; pasti|determine, fix|予定|よてい|jadwal; rencana|schedule, plan
61|説|セツ・ゼイ|と.く|menjelaskan; teori|explain; theory|説明|せつめい|penjelasan|explanation
61|明|メイ・ミョウ|あか.るい・あ.ける|terang; jelas|bright, clear|説明|せつめい|penjelasan|explanation
61|集|シュウ|あつ.まる・あつ.める|berkumpul; mengumpulkan|gather, collect|集まる|あつまる|berkumpul|gather, assemble
62|事|ジ・ズ|こと|hal; urusan; peristiwa|matter, affair|事故|じこ|kecelakaan|accident
62|故|コ|ゆえ|sebab; insiden|reason; circumstance|事故|じこ|kecelakaan|accident
62|合|ゴウ・ガッ|あ.う・あ.わせる|cocok; tepat; bertemu|fit, match, meet|間に合う|まにあう|sempat; tepat waktu|be in time
62|転|テン|ころ.がる・ころ.ぶ|berputar; berguling|revolve, turn|自転車|じてんしゃ|sepeda|bicycle
62|自|ジ・シ|みずか.ら|diri sendiri|self|自転車|じてんしゃ|sepeda|bicycle
62|走|ソウ|はし.る|berlari|run|走る|はしる|berlari|run
63|全|ゼン|まった.く・すべ.て|semua; utuh; aman|whole, all|安全|あんぜん|aman; keselamatan|safety, safe
63|危|キ|あぶ.ない・あや.うい|bahaya|danger, perilous|危険|きけん|berbahaya; bahaya|danger, dangerous
63|険|ケン|けわ.しい|curam; berbahaya|steep; risky|危険|きけん|berbahaya; bahaya|danger, dangerous
63|逃|トウ|に.げる・のが.れる|melarikan diri; mengungsi|escape, flee|逃げる|にげる|melarikan diri; mengungsi|escape, flee
63|立|リツ・リュウ|た.つ・た.てる|berdiri; mendirikan|stand, establish|立つ|たつ|berdiri|stand
63|要|ヨウ|い.る|perlu; inti|need, essential|必要|ひつよう|perlu; dibutuhkan|necessary, need
64|洗|セン|あら.う|mencuci|wash|洗う|あらう|mencuci|wash
64|起|キ|お.きる・お.こす|bangun; terjadi|wake up; occur|起きる|おきる|bangun tidur|wake up, get up
64|歌|カ|うた・うた.う|lagu; menyanyi|song, sing|歌う|うたう|menyanyi|sing
64|忙|ボウ|いそが.しい|sibuk|busy|忙しい|いそがしい|sibuk|busy
64|仕|シ・ジ|つか.える|melayani; melakukan|serve, do|仕事|しごと|pekerjaan|work, job
64|業|ギョウ・ゴウ|わざ|pekerjaan; usaha|business, work|作業|さぎょう|pekerjaan lapangan; tugas|task, operation
65|写|シャ|うつ.す・うつ.る|memotret; menyalin|copy, photograph|写真|しゃしん|foto|photograph
65|真|シン|ま|benar; sejati|true, real|写真|しゃしん|foto|photograph
65|映|エイ|うつ.る・うつ.す|memantul; menayangkan|reflect, project|映画|えいが|film|movie, film
65|洋|ヨウ||Barat; samudra|Western; ocean|洋食|ようしょく|makanan gaya Barat|Western-style food
65|有|ユウ・ウ|あ.る|ada; memiliki|exist, possess|有名|ゆうめい|terkenal|famous
65|私|シ|わたくし・わたし|saya; pribadi|I, private|私|わたし|saya|I, me
66|春|シュン|はる|musim semi|spring|春|はる|musim semi|spring
66|夏|カ・ゲ|なつ|musim panas|summer|夏|なつ|musim panas|summer
66|秋|シュウ|あき|musim gugur|autumn, fall|秋|あき|musim gugur|autumn, fall
66|冬|トウ|ふゆ|musim dingin|winter|冬|ふゆ|musim dingin|winter
66|服|フク||pakaian|clothes|洋服|ようふく|pakaian gaya Barat|Western clothes
66|妹|マイ|いもうと|adik perempuan|younger sister|妹|いもうと|adik perempuan|younger sister
67|野|ヤ|の|ladang; alam bebas|field, plains|野菜|やさい|sayuran|vegetables
67|菜|サイ|な|sayur|vegetable|野菜|やさい|sayuran|vegetables
67|切|セツ・サイ|き.る・き.れる|memotong; penting|cut; earnest|切る|きる|memotong|cut
67|飯|ハン|めし|nasi; makanan|meal, cooked rice|ご飯|ごはん|nasi; makanan|cooked rice, meal
67|持|ジ|も.つ|memegang; membawa|hold, carry|持つ|もつ|memegang; membawa|hold, carry
67|品|ヒン|しな|barang; mutu|goods, article|食品|しょくひん|bahan pangan|food products
68|神|シン・ジン|かみ・かん・こう|dewa; suci|god, spirit|神戸|こうべ|Kobe|Kobe
68|戸|コ|と|pintu; rumah tangga|door, household|神戸|こうべ|Kobe|Kobe
68|残|ザン|のこ.る・のこ.す|tersisa; meninggalkan|remain, leave behind|残念|ざんねん|sayang sekali|regrettable, too bad
68|世|セイ・セ|よ|dunia; generasi|world, generation|お世話|おせわ|bantuan; perhatian|care, help
68|念|ネン||perasaan; perhatian|thought, feeling|残念|ざんねん|sayang sekali|regrettable, too bad
68|迎|ゲイ|むか.える|menyambut; menjemput|welcome, greet|迎える|むかえる|menyambut; menjemput|welcome, meet
"""

_KANJI_RE = re.compile(r'[\u3400-\u4dbf\u4e00-\u9fff\U00020000-\U000323af]')

_ROMA = {
    'あ': 'a', 'い': 'i', 'う': 'u', 'え': 'e', 'お': 'o',
    'か': 'ka', 'き': 'ki', 'く': 'ku', 'け': 'ke', 'こ': 'ko',
    'さ': 'sa', 'し': 'shi', 'す': 'su', 'せ': 'se', 'そ': 'so',
    'た': 'ta', 'ち': 'chi', 'つ': 'tsu', 'て': 'te', 'と': 'to',
    'な': 'na', 'に': 'ni', 'ぬ': 'nu', 'ね': 'ne', 'の': 'no',
    'は': 'ha', 'ひ': 'hi', 'ふ': 'fu', 'へ': 'he', 'ほ': 'ho',
    'ま': 'ma', 'み': 'mi', 'む': 'mu', 'め': 'me', 'も': 'mo',
    'や': 'ya', 'ゆ': 'yu', 'よ': 'yo',
    'ら': 'ra', 'り': 'ri', 'る': 'ru', 'れ': 're', 'ろ': 'ro',
    'わ': 'wa', 'を': 'o', 'ん': 'n',
    'が': 'ga', 'ぎ': 'gi', 'ぐ': 'gu', 'げ': 'ge', 'ご': 'go',
    'ざ': 'za', 'じ': 'ji', 'ず': 'zu', 'ぜ': 'ze', 'ぞ': 'zo',
    'だ': 'da', 'ぢ': 'ji', 'づ': 'zu', 'で': 'de', 'ど': 'do',
    'ば': 'ba', 'び': 'bi', 'ぶ': 'bu', 'べ': 'be', 'ぼ': 'bo',
    'ぱ': 'pa', 'ぴ': 'pi', 'ぷ': 'pu', 'ぺ': 'pe', 'ぽ': 'po',
    'ぁ': 'a', 'ぃ': 'i', 'ぅ': 'u', 'ぇ': 'e', 'ぉ': 'o',
}
_YOON = {'ゃ': 'a', 'ゅ': 'u', 'ょ': 'o'}
_LONG = {'a': 'ā', 'i': 'ī', 'u': 'ū', 'e': 'ē', 'o': 'ō'}


def _romaji_of(kana):
    """Konversi kana ke romaji Hepburn bermakron (mandiri tanpa import core.py)."""
    text = ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in kana)
    out = []
    i = 0
    while i < len(text):
        c = text[i]
        nxt = text[i + 1] if i + 1 < len(text) else ''
        if c == 'ー':
            if out and out[-1] and out[-1][-1] in _LONG:
                out[-1] = out[-1][:-1] + _LONG[out[-1][-1]]
            i += 1
            continue
        if c == 'っ':
            r = _ROMA.get(nxt, '')
            out.append('t' if r.startswith('ch') else r[:1])
            i += 1
            continue
        if nxt in _YOON and c in _ROMA:
            base = _ROMA[c]
            out.append(base[:-1] + _YOON[nxt] if base in ('shi', 'chi', 'ji') else base[:-1] + 'y' + _YOON[nxt])
            i += 2
            continue
        if nxt and nxt in 'ぁぃぅぇぉ' and c in _ROMA:
            out.append(_ROMA[c][:-1] + _ROMA[nxt])
            i += 2
            continue
        if c == 'ん':
            out.append("n'" if nxt and nxt in 'あいうえおやゆよ' else 'n')
            i += 1
            continue
        out.append(_ROMA.get(c, c))
        i += 1
    res = ''.join(out)
    for a, b in (('ou', 'ō'), ('oo', 'ō'), ('uu', 'ū'), ('aa', 'ā')):
        res = res.replace(a, b)
    return res


def _okayama_chars_up_to(paw):
    """Ambil himpunan kanji N4 Okayama sampai ``paw`` (dari modul atau blueprint)."""
    if _okayama_taught_by_mod is not None:
        return _okayama_taught_by_mod(paw, include_n5=False)
    bp = os.path.normpath(
        os.path.join(
            os.path.dirname(os.path.abspath(__file__)),
            '..', '..', '..', 'docs', 'Pemetaan_Okayama_N4_atum.md',
        )
    )
    if not os.path.exists(bp):
        return set()
    with open(bp, encoding='utf-8') as f:
        text = f.read()
    pat = re.compile(r'^\|\s*`paw-(\d+)`\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$', re.MULTILINE)
    chars = set()
    for m in pat.finditer(text):
        p = int(m.group(1))
        if p <= paw:
            chars.update(m.group(2).split())
    return chars


KANJI = []
for _line in _DATA.strip().splitlines():
    (_paw, _char, _on, _kun, _meaning, _english,
     _jp, _kana, _carrier_meaning, _carrier_english) = _line.split('|')
    _romaji = _romaji_of(_kana)
    _carrier = {
        'jp': _jp,
        'kana': _kana,
        'romaji': _romaji,
        'id': _carrier_meaning,
        'meaning': _carrier_meaning,
        'english': _carrier_english,
    }
    KANJI.append({
        'paw': int(_paw),
        'pawId': f'paw-{int(_paw):02d}',
        'char': _char,
        'on': _on,
        'kun': _kun,
        'meaning': _meaning,
        'english': _english,
        'carrier': _carrier,
        'words': [dict(_carrier)],
    })

PAW_KANJI = {
    paw: [entry for entry in KANJI if entry['paw'] == paw]
    for paw in range(PAW_START, PAW_END + 1)
}


def by_paw(paw):
    """Daftar 6 entri kanji N4 Kobe yang dikenalkan pada ``paw`` (53..68 atau ``'paw-53'``..``'paw-68'``)."""
    if isinstance(paw, str) and paw.startswith('paw-'):
        paw = int(paw.split('-', 1)[1])
    return list(PAW_KANJI.get(paw, ()))


def taught_by(paw, include_n5=False, include_okayama=False):
    """Himpunan kanji N4 Kobe yang sudah diajarkan sampai ``paw``.

    - Jika ``include_n5=True``, menyertakan pula seluruh kanji N5 sampai ``paw``.
    - Jika ``include_okayama=True``, menyertakan pula seluruh kanji N4 Okayama sampai ``paw``.
    """
    chars = {entry['char'] for entry in KANJI if entry['paw'] <= paw}
    if include_n5:
        chars |= n5_taught_by(paw)
    if include_okayama:
        chars |= _okayama_chars_up_to(paw)
    return chars


def spell(jp, kana, paw):
    """Kembalikan ``jp`` bila semua kanji di dalamnya sudah diajarkan sampai ``paw``
    (kumulatif N5 + N4 Okayama + N4 Kobe); jika belum, kembalikan ``kana``.
    """
    known = taught_by(paw, include_n5=True, include_okayama=True)
    return jp if set(_KANJI_RE.findall(jp)) <= known else kana


def apply(items, en, offset=196):
    """Daftarkan atau perbarui 96 kartu kanji N4 Kobe ke kamus ``items`` dan ``en``."""
    for index, entry in enumerate(KANJI):
        char = entry['char']
        carrier = {
            'jp': entry['carrier']['jp'],
            'kana': entry['carrier']['kana'],
            'meaning': entry['carrier']['meaning'],
        }
        en(entry['meaning'], entry['english'])
        en(carrier['meaning'], entry['carrier']['english'])
        key = f'kanji:{char}'
        if key not in items:
            items[key] = {
                'id': key,
                'type': 'kanji',
                'jp': char,
                'meaning': entry['meaning'],
                'on': entry['on'],
                'kun': entry['kun'],
            }
        item = items[key]
        item.update(
            jlpt='N4',
            paw=entry['paw'],
            on=entry['on'],
            kun=entry['kun'],
            carrier=dict(carrier),
            coverageOrder=offset + index,
        )
        item['words'] = ([dict(carrier)] + [w for w in item.get('words', []) if w['jp'] != carrier['jp']])[:6]
        item['example'] = carrier['jp']
        item['audioText'] = carrier['kana'].split('・')[0]
