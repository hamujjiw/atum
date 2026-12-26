"""Penanda tata bahasa tiap pola Paw: kalimat berlabel pola harus benar-benar memakai polanya.

Kalimat yang hanya memakai pola lama diberi label None, supaya ujian kota tidak menghitungnya
sebagai uji pola Paw itu."""
import json
import re
import sys
from pathlib import Path

from ejaan import kana_of

V = '[うくぐすつぬぶむる]'
NA = '(?:べんり|じょうぶ|しずか|きれい|ゆうめい|にぎやか|ふべん|げんき|すてき|ひま|たいへん|しんせつ|かんたん|だいじょうぶ|とくい|にがて|すき|きらい)'
TE = '[てで]'
PASSIVE = '(?:られ|[かがさたなばまらわ]れ)'
CAUSATIVE = '(?:させ|[かがさたなばまらわ]せ)'

MARKERS = {
    'paw-03': {'kosoa': '(?:これ|それ|あれ)は', 'ask': '(?:なん|どれ)ですか', 'kono': '(?:この|その|あの|どの)'},
    'paw-04': {'tsu': '(?:いくつ|ひとつ|ふたつ|みっつ|よっつ|いつつ|むっつ|ななつ|やっつ|ここのつ|とお)',
               'counter': '(?:まい|[んっ]ぼん|っぽん|[にごよ]ほん|なんぼん)', 'people': '(?:ひとり|ふたり|にん)'},
    'paw-05': {'price': '(?:えん|いくら)', 'order': 'を.*ください', 'only': 'だけ'},
    'paw-06': {'masu': 'ます', 'object': 'を', 'ask': 'ますか'},
    'paw-07': {'i-adj': 'いです', 'na-adj': NA + 'です', 'donna': 'どんな', 'part': 'は.+が.+です'},
    'paw-08': {'aru': 'あり', 'iru': 'い(?:ます|ません)'},
    'paw-09': {'ni-ga': 'に.*が(?:あり|い)ま', 'wa-ni': 'は.*に(?:あり|い)ま', 'doko': '(?:どこ|ここ|そこ|あそこ)'},
    'paw-10': {'ji': '(?:なん|いち|に|さん|よ|ご|ろく|しち|はち|く|じゅう)じ', 'when': 'に.*ます',
               'date': 'がつ', 'age': '(?:さい|はたち)'},
    'paw-11': {'freq': '(?:まいにち|まいあさ|まいばん|よく|ときどき|いつも|まいしゅう)', 'masen': 'ません',
               'amari': 'あまり.*ません'},
    'paw-12': {'kara': '(?:から|まで)', 'goro': '(?:ごろ|くらい|ぐらい)', 'itsu': 'いつ'},
    'paw-13': {'i-n': '(?:[あおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもらりるれろがぎぐげごばびぶべぼぱぴぷぺぽ]い(?!です|ます)[ぁ-ゖー]|おおきな|ちいさな)',
               'na-n': NA + 'な', 'iro': '(?:いろ|あお|あか|くろ|しろ|ちゃいろ|みどり|きいろ)'},
    'paw-14': {'ni-iku': 'に(?:いき|かえり|き|つき)ま', 'he-iku': 'へ(?:いき|かえり|き)ま',
               'kara-kuru': 'から(?:き|で)ま'},
    'paw-15': {'de-tool': 'で', 'de-place': 'で', 'to': 'と'},
    'paw-16': {'masenka': 'ませんか', 'mashou': 'ましょう(?!か)', 'mashouka': 'ましょうか', 'ka': '[ぁ-ゖー](?<!ほ)か(?![いえけらり])[ぁ-ゖー]',
               'to-ya': '(?:と|や)'},
    'paw-17': {'mashita': 'ました', 'masendeshita': 'ませんでした', 'kara-kimashita': 'から(?:き|で)ました'},
    'paw-18': {'deshita': 'でした', 'janakatta': 'じゃなかった'},
    'paw-19': {'suki': '(?:すき|きらい)', 'adj-neg': '(?:くない|じゃない)', 'kara-why': '(?:から|どうして)'},
    'paw-20': {'itai': '(?:いたい|どうしました|おだいじに)', 'i-past': 'かった', 'adj-link': 'くて|' + NA + 'で(?!す)'},
    'paw-21': {'wakaru': 'わかり', 'ni-learn': '(?:おしえ|ならい)', 'de-lang': '(?:ご|かな|ひらがな|かたかな|かんじ|ことば)で'},
    'paw-22': {'jouzu': '(?:じょうず|へた)', 'desuga': 'ですが'},
    'paw-23': {'te-form': '[っんいしきぎびみりえけせねべめれ]' + TE + '(?!す|ん)', 'te-kudasai': TE + 'ください'},
    'paw-24': {'temoii': TE + 'も(?:いい|だいじょうぶ)', 'tewa-ikemasen': TE + 'はいけません', 'te-seq': TE + '、'},
    'paw-25': {'te-imasu': TE + 'い(?:ま|る)', 'te-state': TE + 'い(?:ま|る)', 'shitte': '(?:しって|しりません)'},
    'paw-26': {'hoshii': 'ほしい', 'tai': 'た(?:い|くない|かった)', 'ni-iku': '(?:へ.+|[いきしちにひみりぎびえけせてねべめれ])に(?:いき|き|かえり)ま'},
    'paw-27': {'yori': 'より', 'dochira': '(?:どちら|ほうが)', 'ichiban': 'いちばん'},
    'paw-28': {'naide': 'ないでください', 'nakereba': 'なければ', 'nakutemo': 'なくても'},
    'paw-29': {'koto-dekiru': 'でき', 'shumi-koto': 'しゅみ', 'mae-ni': 'まえに'},
    'paw-30': {'ta-koto': '(?:ことが(?:あり|ない)|いちど)', 'tari-tari': '[ただ]り.*[ただ]りし',
               'te-kara': TE + 'から', 'ni-naru': '(?:く|に)な(?:り|る|った)'},
    'paw-31': {'futsuu-v': '(?:' + V + '|た|だ|ない)(?:よ|ね|の)?(?:[。、？?]|$)',
               'futsuu-adj': '(?:い|かった|だ|だった|じゃない|じゃなかった)(?:よ|ね|の)?(?:[。、？?]|$)', 'futsuu-q': '(?:[？?]|うん|ううん)'},
    'paw-32': {'mod-past': '[っんいしきみりびえけせてねべめれ][ただ](?!です|ん|ら|り|。|、|$)[ぁ-ゖー]',
               'mod-state': TE + 'いる[ぁ-ゖー]', 'mod-plain': '(?:' + V + '|ない)(?:じかん|ところ|やくそく|よてい|ひと|もの|みせ|ほん|ばしょ|ようじ)'},
    'paw-33': {'toki-clause': 'とき', 'to-cond': '(?:' + V + '|ない)と、', 'douyatte': 'どうやって'},
    'paw-34': {'give-receive': '(?:あげ|もらい|もらう|もらった|くれ)', 'te-ageru-morau': TE + '(?:あげ|もら)',
               'te-kureru': TE + 'くれ'},
    'paw-35': {'to-omou': 'おも(?:い|う)', 'to-iu': 'と(?:いい|いって|いう|いった)', 'deshou-q': 'でしょう'},
    'paw-36': {'tara-cond': '(?:たら|だら)', 'temo-conc': '(?:' + TE + 'も|くても)'},
    'paw-37': {'ndesu': 'んです', 'ndesuka': 'んですか', 'ndesuga': 'んですが'},
    'paw-38': {'kanou': '(?:[えけげせてねべめれ]|られ|でき)ま', 'kanou-neg': '(?:[えけげせてねべめれ]|られ|でき)ません',
               'mou-kanou-neg': '(?:もう.*ません|よかったら)'},
    'paw-39': {'nagara': 'ながら', 'shi-shi': 'し(?:、|$)'},
    'paw-40': {'te-arimasu': TE + 'あり', 'te-okimasu': TE + 'お(?:き|く)', 'te-shimaimashita': '(?:' + TE + 'しま|ちゃ|じゃっ)'},
    'paw-41': {'ikou': '(?:こう|よう|そう|ろう|ぼう|もう|おう|とう|ごう)(?:[。、？?]|$|と|か|よ|ね)',
               'tsumori': 'つもり', 'te-mimasu': '(?:' + TE + 'み(?:ま|る|た)|せっかく)'},
    'paw-42': {'ta-hou-ga-ii': '[ただ]ほうがいい', 'nai-hou-ga-ii': 'ないほうがいい', 'deshou-kamo': '(?:でしょう|かもしれ|たしかに)'},
    'paw-43': {'ba': '[えけげせてねべめれ]ば', 'ba-ii': 'ば(?:いい|よい)', 'nara': 'なら'},
    'paw-44': {'youni': 'ように(?!なり)', 'youni-narimashita': 'ようになり', 'tameni-noni': '(?:ために|のに)'},
    'paw-45': {'sou-mitame': 'そう(?:です|だ|な|に)', 'sugimasu': 'すぎ', 'yasui-nikui': '(?:やすい|にくい)'},
    'paw-46': {'sou-denbun': '[いだるうたつくぐすむぶぬ]そうです', 'rashii': 'らしい', 'you-mitai': '(?:ようです|ような|ように|みたい)'},
    'paw-47': {'ukemi': PASSIVE, 'ukemi-meiwaku': PASSIVE, 'ukemi-de': PASSIVE},
    'paw-48': {'shieki': CAUSATIVE, 'shieki-kyoka': CAUSATIVE, 'sasete-kudasai': CAUSATIVE + 'て(?:ください|いただけ)'},
    'paw-49': {'ka-dou-ka': '(?:か、|かどうか)', 'no-wa-ga': '(?:のは|のが)', 'node': 'ので'},
    'paw-50': {'sonkeigo-tokushu': '(?:いらっしゃ|めしあが|おっしゃ|ごらん)', 'o-kudasai': '(?:お|ご).+ください',
               'o-ni-narimasu': '(?:お|ご).+にな'},
    'paw-51': {'kenjougo-tokushu': '(?:まいり|おり|いたし|もうし|いただき|うかが)', 'o-shimasu': '(?:お|ご).+(?:し|いたし)ます',
               'te-itadakemasenka': TE + 'いただけ'},
    'paw-52': {'tokoro': 'ところ', 'ta-bakari': 'ばかり', 'aida-ni': 'あいだに'},
}


def hira(text):
    return ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in text)


def lines_of(node):
    if isinstance(node, dict):
        if 'jp' in node and 'words' in node and 'pattern' in node:
            yield node
        for value in node.values():
            yield from lines_of(value)
    elif isinstance(node, list):
        for value in node:
            yield from lines_of(value)


def _expanded_markers():
    from n5.split_n5_24 import OLD_TO_NEW
    out = {}
    for old_id, pats in MARKERS.items():
        old_n = int(old_id[4:])
        if old_n <= 36:
            for new_n in OLD_TO_NEW[old_n]:
                out[f'paw-{new_n:02d}'] = pats
    # Okayama 24 Paw (paw-49..72): cocokkan berdasarkan kunci pola dari paw-37..52 lama.
    ok_by_pat = {pk: rx for old_id, pats in MARKERS.items() if int(old_id[4:]) >= 37 for pk, rx in pats.items()}
    return out, ok_by_pat


def mislabeled(paw):
    expanded, ok_by_pat = _expanded_markers()
    markers = expanded.get(paw['id'])
    if markers is None:
        markers = {pk: ok_by_pat[pk] for pk in paw.get('patterns', {}) if pk in ok_by_pat}
    return sorted({(line['pattern'], line['jp']) for line in lines_of(paw['steps'])
                   if line['pattern'] in markers and not re.search(markers[line['pattern']], hira(kana_of(line['jp'])))})


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[2] / 'content'
    bad = [(paw_id, *item) for paw_id in MARKERS
           for item in mislabeled(json.loads((root / f'{paw_id}.json').read_text()))]
    for row in bad:
        print(*row, sep='\t')
    sys.exit(1 if bad else 0)
