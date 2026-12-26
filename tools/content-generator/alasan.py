"""Alasan satu baris di lembar jawaban salah, untuk pola Fukuoka (Paw 1 sampai 24).

Tiap pola punya beberapa baris (penanda, Indonesia, Inggris, tulisan pengguna). Baris pertama yang penandanya kena bagian
yang salah yang tampil; kalau tidak ada yang kena (misalnya salah pilih kata benda), alasannya tidak tampil. Penanda
berupa regex tanpa lookbehind: grup pertama adalah konteks di depannya, dan awalan `=` berarti satu kata utuh, supaya
partikel tidak tertukar dengan huruf di dalam kata (と di とけい). Tanpa kolom keempat, baris dilewati kalau pengguna
sebenarnya sudah menulis bagian itu; dengan kolom keempat (regex), baris hanya untuk tulisan pengguna yang cocok.
Setiap kalimat muat satu baris di samping kucing pada layar 360 px (dijaga tests/e2e/answer-hint.spec.ts).
"""
import json
import os

NA = '(?:しずか|静か|にぎやか|きれい|べんり|便利|ゆうめい|有名|げんき|元気|すてき|ひま|しんせつ|親切|ふべん|不便)'
SIFAT = '(?:あか|しろ|くろ|あお|おおき|ちいさ|たか|やす|あたらし|ふる|赤|白|黒|青|大き|小さ|高|安|新し|古)'
BUKAN_ADA = '^(?!.*(?:ありま|あります))'
BUKAN_IRU = '^(?!.*(?:^|[^あ-ん]|[がにはも])いま[すせ])'
TANYA = '^(?!.*か$)'
PERGI = '(?:い[きく]|行|き|来|かえ|帰)'
TIDAK = ('(?:あり|い|たべ|食べ|のみ|飲み)ます', 'ません artinya tidak.', 'ません means not.', 'ません$')
NUM = '[一二三四五六七八九十百何いちにさんよごろくななはきゅうじ]'

ALASAN = {
    'paw-01:identity': [('です', 'じゃないです artinya bukan.', 'じゃないです means not.', 'じゃない'),
                        ('です', 'Tutup kalimatnya dengan です.', 'End the sentence with です.'),
                        ('=は', 'Topiknya ditandai は.', 'Mark the topic with は.')],
    'paw-01:deny': [('じゃないです', 'Bukan: です jadi じゃないです.', 'Not: です becomes じゃないです.'),
                    ('=は', 'Topiknya ditandai は.', 'Mark the topic with は.')],
    'paw-02:ask': [('どなた', 'どなた lebih sopan daripada だれ.', 'どなた is politer than だれ.', 'だれ'),
                   ('だれ', 'だれ lebih santai daripada どなた.', 'だれ is more casual than どなた.', 'どなた'),
                   ('どなた', 'どなた untuk tanya siapa.', 'どなた asks who.'),
                   ('だれ', 'だれ untuk tanya siapa.', 'だれ asks who.'),
                   ('ですか', 'Tambah か untuk bertanya.', 'Add か to ask.', TANYA)],
    'paw-02:relation': [('=の', 'の menghubungkan dua kata benda.', 'の links two nouns.')],
    'paw-02:also': [('=も', 'も berarti juga, gantinya は.', 'も means too and replaces は.')],
    'paw-03:kosoa': [('これ', 'Tanpa kata benda, pakai これ.', 'With no noun, use これ.', '[こそあ]の'),
                     ('これ', 'これ: benda di dekatmu.', 'これ: something near you.'),
                     ('それ', 'Tanpa kata benda, pakai それ.', 'With no noun, use それ.', '[こそあ]の'),
                     ('それ', 'それ: benda di dekat lawan bicara.', 'それ: near the other person.'),
                     ('あれ', 'Tanpa kata benda, pakai あれ.', 'With no noun, use あれ.', '[こそあ]の'),
                     ('あれ', 'あれ: benda yang jauh dari kita.', 'あれ: far from both of us.')],
    'paw-03:ask': [('何|なん', 'なん untuk tanya apa.', 'なん asks what.'),
                   ('どれ', 'どれ untuk tanya yang mana.', 'どれ asks which one.')],
    'paw-03:kono': [('この', 'この: benda di dekatmu.', 'この: something near you.', 'その|あの|どの'),
                    ('この', 'Di depan benda, pakai この.', 'Use この right before a noun.', '[こそあど]れ|[こそあ]こ'),
                    ('その', 'その: benda di dekat lawan bicara.', 'その: near the other person.', 'この|あの|どの'),
                    ('その', 'Di depan benda, pakai その.', 'Use その right before a noun.', '[こそあど]れ|[こそあ]こ'),
                    ('あの', 'あの: benda yang jauh dari kita.', 'あの: far from both of us.', 'この|その|どの'),
                    ('あの', 'Di depan benda, pakai あの.', 'Use あの right before a noun.', '[こそあど]れ|[こそあ]こ')],
    'paw-04:tsu': [('いくつ', 'いくつ untuk tanya jumlah benda.', 'いくつ asks how many things.'),
                   ('ひとつ|ふたつ|みっつ|よっつ|いつつ|むっつ|ななつ|やっつ|ここのつ|とお|[一二三四五六七八九]つ|十',
                    'Benda pada umumnya pakai ～つ.', 'Count most things with ～つ.', '^(?!.*つ)'),
                   ('みっつ|三つ', 'Tiga benda itu みっつ.', 'Three things is みっつ.', 'さんつ')],
    'paw-05:counter': [('まい|枚', 'Benda tipis dihitung pakai まい.', 'Count flat things with まい.'),
                       (f'({NUM}|[んっ])(?:本|[ほぼぽ]ん)', 'Benda panjang dihitung pakai ほん.',
                        'Count long things with ほん.')],
    'paw-05:people': [('ひとり|一人', 'Satu orang itu ひとり.', 'One person is ひとり.'),
                      ('ふたり|二人', 'Dua orang itu ふたり.', 'Two people is ふたり.'),
                      ('にん|人', 'Tiga orang ke atas pakai にん.', 'Three or more people take にん.')],
    'paw-06:price': [('いくら', 'いくら untuk tanya harga.', 'いくら asks the price.'),
                     ('えん|円', 'Harga itu angka lalu えん.', 'A price is a number, then えん.')],
    'paw-06:order': [('ください', 'Minta barang pakai ください.', 'Ask for things with ください.'),
                     ('=を', 'Barang yang diminta pakai を.', 'What you ask for takes を.')],
    'paw-06:only': [('だけ', 'だけ berarti hanya.', 'だけ means only.')],
    'paw-07:masu': [TIDAK, ('ます', 'Kata kerja sopan berakhir ます.', 'Polite verbs end in ます.')],
    'paw-07:object': [('=を', 'を menandai objek kata kerjanya.', 'を marks what you act on.')],
    'paw-07:ask': [('ますか', 'ませんか dipakai untuk mengajak.', 'ませんか is for inviting.', 'ませんか'),
                   ('ますか', 'Kata kerja pakai ますか.', 'Verbs take ますか.', 'ですか'),
                   ('ますか', 'Bertanya: ます jadi ますか.', 'To ask, ます becomes ますか.', TANYA)],
    'paw-08:i-adj': [('(い)です', 'Sesudah kata sifat い langsung です.', 'い adjectives go before です.'),
                     ('いです', 'Sesudah kata sifat い langsung です.', 'い adjectives go before です.', '[すきしたな]です|だ$')],
    'paw-08:na-adj': [(f'({NA})です', 'Sebelum です, な tidak dipakai.', 'Drop な before です.', 'なです'),
                      (f'({NA})です', 'Sesudah kata sifat な langsung です.', 'な adjectives go before です.')],
    'paw-08:donna': [('どんな', 'どんな untuk tanya seperti apa.', 'どんな asks what kind.')],
    'paw-08:part': [('=が', 'Bagian yang punya sifat pakai が.', 'The part with the trait takes が.'),
                    ('=は', 'Topiknya ditandai は.', 'Mark the topic with は.')],
    'paw-09:aru': [TIDAK,
                     ('あります', 'Benda pakai あります.', 'Things take あります.', BUKAN_ADA),
                   ('=が', 'Yang ada ditandai が.', 'What exists takes が.')],
    'paw-09:iru': [TIDAK, ('います', 'Orang dan hewan pakai います.', 'People and animals take います.', BUKAN_IRU),
                   ('=が', 'Yang ada ditandai が.', 'What exists takes が.')],
    'paw-10:ni-ga': [('=に', 'Tempatnya ditandai に.', 'The place takes に.'),
                     ('=が', 'Yang ada ditandai が.', 'What exists takes が.'),
                     TIDAK,
                     ('あります', 'Benda pakai あります.', 'Things take あります.', BUKAN_ADA),
                     ('います', 'Orang dan hewan pakai います.', 'People and animals take います.', BUKAN_IRU)],
    'paw-10:wa-ni': [('=に', 'Tempatnya ditandai に.', 'The place takes に.'),
                     ('=は', 'Yang dicari ditandai は.', 'What you locate takes は.'),
                     TIDAK,
                     ('あります', 'Benda pakai あります.', 'Things take あります.', BUKAN_ADA),
                     ('います', 'Orang dan hewan pakai います.', 'People and animals take います.', BUKAN_IRU)],
    'paw-10:doko': [('どこ', 'どこ untuk tanya tempat.', 'どこ asks where.'),
                    ('あそこ', 'あそこ: tempat yang jauh.', 'あそこ: a place far away.'),
                    ('ここ', 'ここ: tempat di dekatmu.', 'ここ: a place near you.'),
                    ('そこ', 'そこ: tempat di dekat lawan bicara.', 'そこ: near the other person.')],
    'paw-11:ji': [('[ふぷ]ん|分', 'Menit pakai ふん atau ぷん.', 'Minutes take ふん or ぷん.'),
                  ('時|じ(?!しょ)', 'Jam itu angka lalu じ.', 'The hour is a number, then じ.')],
    'paw-11:when': [(f'=に(?!{PERGI})', 'Jam yang pasti pakai に.', 'Exact clock times take に.')],
    'paw-12:date': [('月(?!曜)|がつ', 'Nama bulan itu angka lalu がつ.', 'A month is a number, then がつ.')],
    'paw-12:age': [('はたち|二十歳', 'Umur 20 itu はたち.', 'Age 20 is はたち.'),
                   ('さい|歳', 'Umur itu angka lalu さい.', 'Age is a number, then さい.')],
    'paw-13:freq': [('まいにち|毎日', 'まいにち berarti setiap hari.', 'まいにち means every day.'),
                    ('まいあさ|毎朝', 'まいあさ berarti setiap pagi.', 'まいあさ means every morning.'),
                    ('まいばん|毎晩', 'まいばん berarti setiap malam.', 'まいばん means every night.'),
                    ('ときどき|時々', 'ときどき berarti kadang-kadang.', 'ときどき means sometimes.'),
                    ('いつも', 'いつも berarti selalu.', 'いつも means always.'),
                    ('よく', 'よく berarti sering.', 'よく means often.')],
    'paw-14:masen': [('ません', 'Tidak: ます jadi ません.', 'Not: ます becomes ません.')],
    'paw-14:amari': [('ません', 'あまり berpasangan dengan ません.', 'あまり goes with ません.'),
                     ('あまり', 'あまり berarti jarang.', 'あまり means rarely.')],
    'paw-15:kara': [('から', 'から menandai awalnya.', 'から marks the start.'),
                    ('まで', 'まで menandai akhirnya.', 'まで marks the end.')],
    'paw-15:goro': [('ごろ', 'Sekitar jam segitu pakai ごろ.', 'Around a time takes ごろ.'),
                    ('[くぐ]らい', 'Kira-kira berapa lama pakai くらい.', 'About how long takes くらい.')],
    'paw-15:itsu': [('いつ', 'いつ untuk tanya kapan.', 'いつ asks when.')],
    'paw-16:i-n': [(f'({SIFAT})い', 'Sesudah い langsung bendanya.', 'い adjectives go right before nouns.',
                    f'{SIFAT}[なくでの]')],
    'paw-16:na-n': [(f'({NA})な', 'Di depan benda, な tetap dipakai.', 'Keep な before a noun.')],
    'paw-16:iro': [('=の', 'Nama warna pakai の.', 'Color nouns take の.')],
    'paw-17:ni-iku': [(f'=に(?={PERGI})', 'Tempat tujuan pakai に.', 'The destination takes に.')],
    'paw-17:he-iku': [('=へ', 'Arah pakai へ, dibaca え.', 'Direction takes へ, read え.')],
    'paw-18:kara-kuru': [('から', 'Tempat asal pakai から.', 'The starting place takes から.')],
    'paw-19:de-tool': [('=で', 'Kendaraan atau alat pakai で.', 'A vehicle or tool takes で.')],
    'paw-19:de-place': [('=で', 'Tempat kegiatan pakai で.', 'Where you do it takes で.')],
    'paw-19:to': [('=と', 'Bersama siapa: pakai と.', 'Who you are with takes と.')],
    'paw-20:masenka': [('ませんか', 'Mengajak: ます jadi ませんか.', 'To invite, use ませんか.')],
    'paw-20:mashou': [('ましょう', 'Ayo: ます jadi ましょう.', "Let's: ます becomes ましょう.")],
    'paw-21:mashouka': [('ましょうか', 'Mengusulkan: pakai ましょうか.', 'To suggest, use ましょうか.')],
    'paw-21:ka': [('=か', 'か di antara dua benda: atau.', 'か between two nouns means or.')],
    'paw-21:to-ya': [('=と', 'と untuk daftar yang lengkap.', 'と gives the full list.'),
                     ('=や', 'や untuk beberapa contoh.', 'や gives a few examples.')],
    'paw-22:mashita': [('ました', 'Sudah lewat: ます jadi ました.', 'Past: ます becomes ました.')],
    'paw-23:masendeshita': [('ませんでした', 'Dulu tidak: pakai ませんでした.', 'Past not: use ませんでした.')],
    'paw-23:kara-kimashita': [('から', 'Tempat asal pakai から.', 'The place of origin takes から.'),
                              ('ました', 'Sudah lewat: きます jadi きました.', 'Past: きます becomes きました.')],
    'paw-24:deshita': [('でした', 'じゃなかったです artinya dulu bukan.', 'じゃなかったです means was not.',
                         'じゃなかった'),
                       ('でした', 'Sudah lewat: です jadi でした.', 'Past: です becomes でした.')],
    'paw-24:janakatta': [('じゃなかった', 'Dulu bukan: じゃなかったです.', 'Was not: じゃなかったです.')],
}


def write_pattern_slips(root):
    """content/pattern-slips.json; pola yang tidak ada di Paw-nya menggagalkan pembangunan."""
    for key in ALASAN:
        paw, pattern = key.split(':')
        with open(os.path.join(root, f'{paw}.json'), encoding='utf-8') as file:
            cards = [card for step in json.load(file)['steps'] for card in step['cards']]
        if paw != 'paw-01' and not any(card.get('pattern') == pattern for card in cards):
            raise ValueError(f'alasan.py: pola {key} tidak ada')
    slips = {key: [{'on': on, 'id': id_text, 'en': en_text, **({'given': given[0]} if given else {})}
                   for on, id_text, en_text, *given in rows]
             for key, rows in ALASAN.items()}
    with open(os.path.join(root, 'pattern-slips.json'), 'w', encoding='utf-8') as file:
        json.dump(slips, file, ensure_ascii=False, indent=2)
        file.write('\n')
    return len(slips)


if __name__ == '__main__':
    print(write_pattern_slips(os.path.join(os.path.dirname(__file__), '..', '..', 'content')),
          'pola ke content/pattern-slips.json')
