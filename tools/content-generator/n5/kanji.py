"""Cakupan paw 01–36 dari matriks.csv (baris Kanji), dicocokkan dengan cakupan.md.

Kana kata pembawa memakai kana_atau_contoh, bukan bacaan_karakter yang hanya
memuat bagian karakter (misalnya 名: な, tetapi 名前: なまえ).
Bacaan alternatif dipisahkan ・.
"""
import re


# paw | kanji | kata pembawa | bacaan | arti kanji | arti kata pembawa
_DATA = """
2|人|人|ひと|orang|orang
2|名|名前|なまえ|nama; terkenal|nama
2|国|国|くに|negara|negara
3|学|学生|がくせい|belajar|pelajar
3|生|学生|がくせい|hidup; lahir|pelajar
3|何|何|なん・なに|apa|apa
3|本|本|ほん|buku; asal|buku
4|一|一|いち|satu|satu
4|二|二|に|dua|dua
4|三|三|さん|tiga|tiga
4|四|四|よん・し|empat|empat
4|五|五|ご|lima|lima
4|六|六|ろく|enam|enam
4|七|七|なな・しち|tujuh|tujuh
4|八|八|はち|delapan|delapan
5|九|九|きゅう・く|sembilan|sembilan
5|十|十|じゅう|sepuluh|sepuluh
5|百|百|ひゃく|seratus|seratus
5|千|千|せん|seribu|seribu
5|円|円|えん|yen; lingkaran|yen
6|食|食べる|たべる|makan; makanan|makan
6|飲|飲む|のむ|minum|minum
6|水|水|みず|air|air
7|大|大きい|おおきい|besar|besar
7|小|小さい|ちいさい|kecil|kecil
7|高|高い|たかい|tinggi; mahal|tinggi; mahal
9|上|上|うえ|atas|atas
9|下|下|した|bawah|bawah
9|中|中|なか|dalam; tengah|dalam; tengah
9|右|右|みぎ|kanan|kanan
9|左|左|ひだり|kiri|kiri
10|日|一日|いちにち|hari; matahari|satu hari
10|月|一月|いちがつ|bulan|Januari
10|年|一年|いちねん|tahun|satu tahun
10|時|一時|いちじ|waktu; jam|jam satu
10|分|一分|いっぷん|menit; bagian|satu menit
11|毎|毎日|まいにち|setiap|setiap hari
11|朝|朝|あさ|pagi|pagi
11|夜|夜|よる|malam|malam
12|午|午前|ごぜん|tengah hari|pagi (a.m.)
12|前|午前|ごぜん|depan; sebelum|pagi (a.m.)
12|後|午後|ごご|belakang; sesudah|siang, sore (p.m.)
12|間|時間|じかん|antara; waktu|waktu
12|曜|日曜日|にちようび|hari dalam seminggu|hari Minggu
14|行|行く|いく|pergi|pergi
14|来|来る|くる|datang|datang
15|駅|駅|えき|stasiun|stasiun
15|車|車|くるま|mobil|mobil
15|電|電車|でんしゃ|listrik|kereta
16|見|見る|みる|melihat|melihat
18|天|天気|てんき|langit|cuaca
18|気|天気|てんき|semangat; udara|cuaca
20|目|目|め|mata|mata
21|話|話す|はなす|bicara; cerita|berbicara
21|語|日本語|にほんご|bahasa; kata|bahasa Jepang
21|聞|聞く|きく|dengar|mendengar
21|先|先生|せんせい|depan; lebih dulu|guru
22|校|学校|がっこう|sekolah|sekolah
22|店|店|みせ|toko|toko
22|男|男|おとこ|laki-laki|laki-laki
22|女|女|おんな|perempuan|perempuan
23|今|今|いま|sekarang|sekarang
23|休|休む|やすむ|istirahat; libur|beristirahat
23|入|入口|いりぐち|masuk|pintu masuk
23|出|出口|でぐち|keluar|pintu keluar
24|東|東|ひがし|timur|timur
24|西|西|にし|barat|barat
24|北|北|きた|utara|utara
24|南|南|みなみ|selatan|selatan
24|口|口|くち|mulut; pintu|mulut
25|書|書く|かく|menulis|menulis
25|読|読む|よむ|membaca|membaca
26|山|山|やま|gunung|gunung
26|川|川|かわ|sungai|sungai
26|白|白い|しろい|putih|putih
27|多|多い|おおい|banyak|banyak
27|少|少ない|すくない|sedikit|sedikit
27|赤|赤い|あかい|merah|merah
27|安|安い|やすい|murah; tenang|murah
28|魚|魚|さかな|ikan|ikan
28|花|花|はな|bunga|bunga
28|子|子供|こども|anak|anak
29|新|新しい|あたらしい|baru|baru
29|金|お金|おかね|emas; uang|uang
29|万|万|まん|sepuluh ribu|sepuluh ribu
30|空|空|そら|langit, kosong|langit
10|半|一時半|いちじはん|setengah|jam setengah dua
18|雨|雨|あめ|hujan|hujan
19|木|木|き|pohon|pohon
36|火|火|ひ|api|api
36|土|土|つち|tanah|tanah
31|手|手|て|tangan|tangan
32|会|会社|かいしゃ|bertemu; perkumpulan|perusahaan
32|長|長い|ながい|panjang; kepala|panjang, lama
32|青|青い|あおい|biru|biru
33|外|外|そと|luar|luar
34|父|父|ちち|ayah|ayah (saya)
34|母|母|はは|ibu|ibu (saya)
34|友|友達|ともだち|teman|teman
35|言|言う|いう|berkata|berkata
"""

from n5.split_n5_24 import OLD_TO_NEW as _OLD_TO_NEW, SPLIT_SPECS as _SPLIT_SPECS

KANJI = []
for _line in _DATA.strip().splitlines():
    _paw, _char, _jp, _kana, _meaning, _carrier_meaning = _line.split('|')
    _old = int(_paw)
    _news = _OLD_TO_NEW[_old]
    if len(_news) == 2:
        _spec = _SPLIT_SPECS[_old]
        _new_paw = _news[0] if _char in _spec['carriers'][0] else _news[1]
    else:
        _new_paw = _news[0]
    KANJI.append({'paw': _new_paw, 'char': _char, 'meaning': _meaning,
                  'carrier': {'jp': _jp, 'kana': _kana, 'meaning': _carrier_meaning}})
KANJI.sort(key=lambda entry: entry['paw'])


def taught_by(paw):
    return {entry['char'] for entry in KANJI if entry['paw'] <= paw}


def spell(jp, kana, paw):
    return jp if set(re.findall(r'[\u3400-\u4dbf\u4e00-\u9fff\U00020000-\U000323af]', jp)) <= taught_by(paw) else kana


# Bacaan on, kun, dan terjemahan untuk kartu yang belum ada di kurikulum lama.
NEW_ITEMS = {
    '百': ('ヒャク', '', 'one hundred'),
    '千': ('セン', 'ち', 'one thousand'),
    '万': ('マン・バン', '', 'ten thousand'),
    '白': ('ハク・ビャク', 'しろ・しろ.い', 'white'),
    '赤': ('セキ・シャク', 'あか・あか.い', 'red'),
    '青': ('セイ・ショウ', 'あお・あお.い', 'blue'),
    '目': ('モク・ボク', 'め', 'eye'),
    '東': ('トウ', 'ひがし', 'east'),
    '西': ('セイ・サイ', 'にし', 'west'),
    '北': ('ホク', 'きた', 'north'),
    '南': ('ナン・ナ', 'みなみ', 'south'),
    '川': ('セン', 'かわ', 'river'),
    '魚': ('ギョ', 'うお・さかな', 'fish'),
}


def apply(items, en):
    """Tambahkan kartu mandiri tanpa mengubah urutan/unit kurikulum lama."""
    for meaning, english in [('beristirahat', 'rest'), ('perusahaan', 'company'),
                             ('satu menit', 'one minute'), ('mendengar', 'hear'),
                             ('satu hari', 'one day'), ('Januari', 'January'),
                             ('satu tahun', 'one year'), ('jam satu', 'one o’clock'),
                             ('jam setengah dua', 'half past one'), ('mulut', 'mouth')]:
        en(meaning, english)
    for index, entry in enumerate(KANJI):
        char, carrier = entry['char'], entry['carrier']
        key = f'kanji:{char}'
        if key not in items:
            on, kun, english = NEW_ITEMS[char]
            items[key] = {'id': key, 'type': 'kanji', 'jp': char,
                          'meaning': entry['meaning'], 'on': on, 'kun': kun}
            en(entry['meaning'], english)
        item = items[key]
        item.update(jlpt='N5', paw=entry['paw'], carrier=dict(carrier), coverageOrder=index)
        item['words'] = ([dict(carrier)] + [w for w in item.get('words', []) if w['jp'] != carrier['jp']])[:6]
        item['example'] = carrier['jp']
        item['audioText'] = carrier['kana'].split('・')[0]
