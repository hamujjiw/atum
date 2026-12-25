"""Katalog resmi 96 kanji N4 Kota 3 (Okayama) untuk paw-37 sampai paw-52.

Meniru pola ``tools/content-generator/n5/kanji.py``:
- Tepat 6 kanji baru per paw (16 paw x 6 = 96 kanji unik).
- 0 duplikasi internal dan 0 bentrok dengan 100 kanji N5 di ``n5/kanji.py``.
- Seluruh 6 kanji bentrok lama (聞 年 朝 多 外 国) dan kanji salah kota (広)
  telah dihapus; seluruh kata pembawa selaras dengan ``docs/arsip/Pemetaan_Okayama_N4_atum.md``.
"""
import re

from n5.kanji import taught_by as n5_taught_by

PAW_START = 37
PAW_END = 52
KANJI_PER_PAW = 6

# paw | kanji | on | kun | arti ID | arti EN | kata pembawa | kana | arti kata ID | arti kata EN
_DATA = """
37|岡|コウ|おか|bukit|hill|岡山|おかやま|Okayama|Okayama
37|道|ドウ、トウ|みち|jalan; cara|road; way|道|みち|jalan|road, street
37|近|キン|ちか.い|dekat|near|近い|ちかい|dekat|near, close
37|遠|エン、オン|とお.い|jauh|far|遠い|とおい|jauh|far
37|乗|ジョウ|の.る、の.せる|naik (kendaraan)|ride, board|乗る|のる|naik (kendaraan)|ride, get on
37|降|コウ|お.りる、ふ.る|turun; jatuh (hujan)|get off; fall (rain)|降りる|おりる|turun (kendaraan)|get off
38|作|サク、サ|つく.る|membuat|make|作る|つくる|membuat|make
38|料|リョウ||bahan; biaya|fee; materials|料理|りょうり|masakan|cooking, dish
38|理|リ||alasan; aturan|reason; logic|料理|りょうり|masakan|cooking, dish
38|味|ミ|あじ、あじ.わう|rasa|taste, flavor|味|あじ|rasa|taste, flavor
38|肉|ニク||daging|meat|肉|にく|daging|meat
38|桃|トウ|もも|buah persik|peach|桃|もも|buah persik|peach
39|音|オン、イン|おと、ね|suara; bunyi|sound|音楽|おんがく|musik|music
39|楽|ガク、ラク|たの.しい、たの.しむ|musik; menyenangkan; nyaman|music; fun; comfort|音楽|おんがく|musik|music
39|静|セイ、ジョウ|しず.か|tenang; sunyi|quiet, calm|静か|しずか|tenang|quiet
39|便|ベン、ビン|たよ.り|praktis; surat|convenience; mail|便利|べんり|praktis|convenient
39|利|リ|き.く|manfaat; keuntungan|benefit; profit|便利|べんり|praktis|convenient
39|室|シツ|むろ|ruangan|room|教室|きょうしつ|ruang kelas|classroom
40|開|カイ|ひら.く、あ.ける、あ.く|membuka|open|開ける|あける|membuka|open
40|閉|ヘイ|と.じる、し.める、し.まる|menutup|close|閉める|しめる|menutup|close
40|旅|リョ|たび|perjalanan|trip, travel|旅館|りょかん|penginapan tradisional|traditional inn
40|館|カン|やかた|gedung; balai|hall, building|旅館|りょかん|penginapan tradisional|traditional inn
40|置|チ|お.く|meletakkan|put, place|置く|おく|meletakkan|put, place
40|忘|ボウ|わす.れる|lupa|forget|忘れる|わすれる|lupa|forget
41|決|ケツ|き.める、き.まる|memutuskan|decide|決める|きめる|memutuskan|decide
41|計|ケイ|はか.る|mengukur; rencana|plan; measure|計画|けいかく|rencana|plan
41|画|ガ、カク||gambar; rencana|picture; plan|計画|けいかく|rencana|plan
41|島|トウ|しま|pulau|island|島|しま|pulau|island
41|船|セン|ふね、ふな|kapal; perahu|ship, boat|船|ふね|kapal|ship, boat
41|試|シ|こころ.みる、ため.す|mencoba; menguji|try, test|試す|ためす|mencoba|try, test
42|病|ビョウ、ヘイ|や.む、やまい|sakit; penyakit|illness, sick|病院|びょういん|rumah sakit|hospital
42|院|イン||lembaga; gedung|institution|病院|びょういん|rumah sakit|hospital
42|薬|ヤク|くすり|obat|medicine|薬|くすり|obat|medicine
42|体|タイ、テイ|からだ|tubuh; badan|body|体|からだ|tubuh|body
42|熱|ネツ|あつ.い|panas; demam|heat; fever|熱|ねつ|demam|fever
42|晴|セイ|は.れる、は.らす|cerah|clear weather|晴れる|はれる|menjadi cerah|clear up
43|急|キュウ|いそ.ぐ|terburu-buru; mendadak|hurry; sudden|急ぐ|いそぐ|terburu-buru|hurry
43|城|ジョウ|しろ|kastel|castle|岡山城|おかやまじょう|Kastel Okayama|Okayama Castle
43|橋|キョウ|はし|jembatan|bridge|橋|はし|jembatan|bridge
43|歩|ホ、ブ、フ|ある.く、あゆ.む|berjalan kaki; langkah|walk; step|歩く|あるく|berjalan kaki|walk
43|渡|ト|わた.る、わた.す|menyeberang; menyerahkan|cross; hand over|渡る|わたる|menyeberang|cross
43|園|エン|その|taman; kebun|garden, park|後楽園|こうらくえん|Taman Korakuen|Korakuen Garden
44|習|シュウ|なら.う|belajar; berlatih|learn, practice|練習|れんしゅう|latihan|practice
44|勉|ベン||berusaha keras|exertion|勉強|べんきょう|belajar|study
44|強|キョウ、ゴウ|つよ.い、つよ.まる|kuat; tekun|strong|勉強|べんきょう|belajar|study
44|使|シ|つか.う|menggunakan|use|使う|つかう|menggunakan|use
44|貯|チョ||menyimpan; menabung|savings, store|貯金|ちょきん|tabungan|savings
44|通|ツウ、ツ|とお.る、かよ.う|melewati; pulang-pergi|pass through; commute|通う|かよう|pulang-pergi rutin|commute
45|重|ジュウ、チョウ|おも.い、かさ.ねる|berat; penting|heavy; important|重い|おもい|berat|heavy
45|軽|ケイ|かる.い、かろ.やか|ringan|light|軽い|かるい|ringan|light
45|甘|カン|あま.い、あま.える|manis|sweet|甘い|あまい|manis|sweet
45|買|バイ|か.う|membeli|buy|買い物|かいもの|belanja|shopping
45|物|ブツ、モツ|もの|benda; barang|thing, object|買い物|かいもの|belanja|shopping
45|選|セン|えら.ぶ|memilih|choose, select|選ぶ|えらぶ|memilih|choose
46|祭|サイ|まつ.る、まつ.り|festival; perayaan|festival|祭り|まつり|festival|festival
46|予|ヨ||sebelumnya; perkiraan|beforehand; forecast|予報|よほう|prakiraan|forecast
46|報|ホウ|むく.いる|kabar; laporan|report, news|予報|よほう|prakiraan|forecast
46|風|フウ、フ|かぜ、かざ|angin; gaya|wind; style|風|かぜ|angin|wind
46|雲|ウン|くも|awan|cloud|雲|くも|awan|cloud
46|雪|セツ|ゆき|salju|snow|雪|ゆき|salju|snow
47|落|ラク|お.ちる、お.とす|jatuh; menjatuhkan|fall, drop|落とす|おとす|menjatuhkan|drop
47|怒|ド|いか.る、おこ.る|marah|angry|怒る|おこる|marah|get angry
47|褒|ホウ|ほ.める|memuji|praise|褒める|ほめる|memuji|praise
47|盗|トウ|ぬす.む|mencuri|steal|盗む|ぬすむ|mencuri|steal
47|壊|カイ|こわ.す、こわ.れる|merusak; rusak|break, demolish|壊す|こわす|merusak|break
47|割|カツ|わ.る、わ.れる、わり|memecahkan; membagi|divide; crack|割る|わる|memecahkan|break, crack
48|働|ドウ|はたら.く|bekerja|work|働く|はたらく|bekerja|work
48|早|ソウ、サッ|はや.い、はや.める|cepat; awal|early; fast|早い|はやい|cepat; awal|early, fast
48|帰|キ|かえ.る、かえ.す|pulang|return home|帰る|かえる|pulang|return home
48|許|キョ|ゆる.す|mengizinkan; memaafkan|permit; forgive|許す|ゆるす|mengizinkan|permit, forgive
48|頼|ライ|たの.む、たよ.る|meminta; mengandalkan|request; rely on|頼む|たのむ|meminta|ask, request
48|運|ウン|はこ.ぶ|mengangkut; nasib|carry; luck|運ぶ|はこぶ|mengangkut|carry
49|知|チ|し.る|mengetahui|know|知る|しる|mengetahui|know
49|考|コウ|かんが.える|berpikir|think|考える|かんがえる|berpikir|think
49|質|シツ、シチ||kualitas; pertanyaan|quality; matter|質問|しつもん|pertanyaan|question
49|問|モン|と.う、と.い|bertanya; soal|question; ask|質問|しつもん|pertanyaan|question
49|調|チョウ|しら.べる、ととの.う|memeriksa; nada|investigate; tone|調べる|しらべる|memeriksa|look up, check
49|美|ビ|うつく.しい|indah; cantik|beauty, beautiful|美術館|びじゅつかん|museum seni|art museum
50|客|キャク、カク||tamu; pelanggan|guest, customer|お客様|おきゃくさま|tamu; pelanggan|guest, customer
50|席|セキ||tempat duduk|seat|席|せき|tempat duduk|seat
50|待|タイ|ま.つ|menunggu|wait|待つ|まつ|menunggu|wait
50|座|ザ|すわ.る|duduk|sit; seat|座る|すわる|duduk|sit
50|茶|チャ、サ||teh|tea|お茶|おちゃ|teh|tea
50|様|ヨウ|さま|Tuan/Nyonya; wujud|Mr./Ms. (polite); manner|お客様|おきゃくさま|tamu; pelanggan|guest, customer
51|申|シン|もう.す|berkata; bernama (rendah hati)|say (humble)|申します|もうします|bernama (rendah hati)|be called (humble)
51|参|サン|まい.る|pergi; datang (rendah hati)|go, come (humble)|参ります|まいります|pergi; datang (rendah hati)|go, come (humble)
51|届||とど.ける、とど.く|mengantarkan; tiba|deliver; reach|届ける|とどける|mengantarkan|deliver
51|送|ソウ|おく.る|mengirim; mengantar|send|送る|おくる|mengirim|send
51|助|ジョ|たす.ける、たす.かる|menolong|help, save|助ける|たすける|menolong|help
51|礼|レイ、ライ||sopan santun; terima kasih|thanks; courtesy|お礼|おれい|ucapan terima kasih|thanks, gratitude
52|始|シ|はじ.める、はじ.まる|mulai|begin|始まる|はじまる|dimulai|begin
52|終|シュウ|お.わる、お.える|selesai; akhir|end|終わる|おわる|berakhir|end
52|着|チャク、ジャク|き.る、つ.く|tiba; memakai|arrive; wear|着く|つく|tiba|arrive
52|発|ハツ、ホツ||berangkat; memancarkan|departure; emit|出発|しゅっぱつ|keberangkatan|departure
52|次|ジ、シ|つ.ぐ、つぎ|berikutnya|next|次|つぎ|berikutnya|next
52|別|ベツ|わか.れる|berpisah; terpisah|separate, part|別れる|わかれる|berpisah|part, separate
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


def parse(data):
    """Ubah baris `paw|kanji|on|kun|arti|english|kata|kana|arti kata|english kata` jadi entri kanji."""
    entries = []
    for line in data.strip().splitlines():
        (paw, char, on, kun, meaning, english,
         jp, kana, carrier_meaning, carrier_english) = line.split('|')
        carrier = {
            'jp': jp,
            'kana': kana,
            'romaji': _romaji_of(kana),
            'id': carrier_meaning,
            'meaning': carrier_meaning,
            'english': carrier_english,
        }
        entries.append({
            'paw': int(paw),
            'pawId': f'paw-{int(paw):02d}',
            'char': char,
            'on': on,
            'kun': kun,
            'meaning': meaning,
            'english': english,
            'carrier': carrier,
            'words': [dict(carrier)],
        })
    return entries


KANJI = parse(_DATA)

PAW_KANJI = {
    paw: [entry for entry in KANJI if entry['paw'] == paw]
    for paw in range(PAW_START, PAW_END + 1)
}


def by_paw(paw):
    """Daftar 6 entri kanji N4 yang dikenalkan pada ``paw`` (37..52 atau ``'paw-37'``..``'paw-52'``)."""
    if isinstance(paw, str) and paw.startswith('paw-'):
        paw = int(paw.split('-', 1)[1])
    return list(PAW_KANJI.get(paw, ()))


def taught_by(paw, include_n5=False):
    """Himpunan kanji N4 Okayama yang sudah diajarkan sampai ``paw``.

    Jika ``include_n5=True``, menyertakan pula seluruh kanji N5 sampai ``paw``.
    """
    n4_chars = {entry['char'] for entry in KANJI if entry['paw'] <= paw}
    return (n5_taught_by(paw) | n4_chars) if include_n5 else n4_chars


def spell(jp, kana, paw):
    """Kembalikan ``jp`` bila semua kanji di dalamnya sudah diajarkan sampai ``paw``
    (kumulatif N5 + N4 Okayama); jika belum, kembalikan ``kana``.
    """
    known = taught_by(paw, include_n5=True)
    return jp if set(_KANJI_RE.findall(jp)) <= known else kana


def apply(items, en, offset=100):
    """Daftarkan atau perbarui 96 kartu kanji N4 Okayama ke kamus ``items`` dan ``en``."""
    apply_entries(KANJI, items, en, offset)


def apply_entries(entries, items, en, offset):
    """Daftarkan atau perbarui kartu kanji N4 ``entries`` ke kamus ``items`` dan ``en``."""
    for index, entry in enumerate(entries):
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
        item['audioText'] = carrier['kana'].split('、')[0]
