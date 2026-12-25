"""Pemeriksa bacaan furigana dan suara: bacaan aplikasi dibandingkan dengan kamus Jepang (MeCab + unidic-lite).

Aplikasi membaca kanji lewat content/glossary.json; kata yang tidak ada di sana jatuh ke bacaan kanji tunggal, sehingga
何時まで sempat tampil なにじまで. Skrip ini mengambil semua teks berkanji yang tampil (scripts/check-readings.mjs),
membandingkan bacaannya, dan menulis sidik yang benar ke scripts/readings-ok.json. check:content gagal untuk teks yang
sidiknya tidak ada di sana.

Cara pakai: pip install fugashi unidic-lite, lalu python3 tools/voice/bacaan.py
Bacaan yang salah dibetulkan di _EXTRA_GLOSS (tools/content-generator/build.py), bukan di sini. Kalau yang salah
kamusnya, tambahkan ke SAH di bawah sesudah diperiksa dengan mata.
"""
import collections
import difflib
import json
import re
import subprocess
import sys

import fugashi

OUT = 'scripts/readings-ok.json'
KANJI = re.compile(r'[一-龯々]')
# Bacaan aplikasi yang benar walau berbeda dari pilihan MeCab: kata -> {bacaan: pola yang harus ada di teksnya}.
SAH = {
    '何時': {'なんじ': '何時'}, '何分': {'なんぷん': '何分'}, '何人': {'なんにん': '何人'},
    # なに di depan を/が/も/か/に/し; 何の, 何で, dan 何まで tetap harus なん.
    '何': {'なに': '何(?:[をがもかにし]|$)'},
    '九': {'く': '九[時月]'}, '四': {'よ': '四[時人年]', 'し': '四月', 'よっ': '四つ'}, '七': {'しち': '七[時月]'},
    '六': {'むっ': '六つ'}, '八': {'やっ': '八つ'}, '一': {'いっ': '一[本分杯匹周兆点階か週]|[十百千]一', 'ひと': '一晩'}, '三': {'み': '三日月'},
    '本': {'ほん': '二本', 'ぼん': '三本'}, '三本': {'さんぼん': '三本'}, '階': {'がい': '[三何]階'},
    '日': {'び': '曜日|収集日|誕生日|記念日|休館日'}, '一日': {'いたち': '一日[ではここ本で]', 'ついちにち': '一日'},
    '分': {'ふん': '分', 'ぷん': '何分', 'ごふん': '5分', 'さんじゅっぷん': '30分', 'ふんじゅっぷん': '30分', 'さん': '30分'},
    '一分': {'いっぷん': '一分'}, '十分': {'じゅっぷん': '十分'}, '三十分': {'さんじゅっぷん': '三十分'},
    '時、～分': {'ときふん': '～時'}, '一匹': {'いっぴき': '一匹'}, '一杯': {'いっぱい': '一杯'},
    '月': {'がつき': '～月', 'つ': '～月|11月', 'づき': '三日月', 'じゅうがつ': '10月', 'じゅういちがつ': '11月', 'じゅういちがつき': '11月'},
    '歳': {'さい': '～歳', '歳': '～歳'}, '年': {'じゅうねん': '10年', 'いちねん': '1年'}, '中': {'じゅう': '一年中|世界中'},
    '私': {'わたし': '私'}, '日本': {'にほん': '日本', 'にちほん': '毎日本'}, '明日本': {'あしたほん': '明日本'},
    '明日': {'あした': '明日'}, '今日': {'きょう': '今日'}, '今': {'いま': '今'}, '皆': {'みんな': '皆'},
    '人': {'じん': '(?:日本|外国|インドネシア)人'}, '言う': {'いう': '言う'}, '辛い': {'からい': '辛い'},
    '降り': {'おり': '降りおくれる'}, '二': {'ふつ': '二日'}, '強い': {'つよい': '強い'},
    '重そう': {'おもそう': '重そう'}, '軽そう': {'かるそう': '軽そう'},
    '深い': {'ふかい': '深い', 'ぶかい': '興味深い'}, '開い': {'あい': '開いて|開いた'}, '開き': {'あき': '開きま'}, '開く': {'あく': '開く'},
    '空い': {'すい': '空い[たて]'}, '空く': {'すく': '^空く$'}, '通っ': {'かよっ': '^通っています$', 'とおっ': '車が通って'},
    '入り': {'いり': '気に入り'}, '入れ': {'はいれ': '入れません|ので、入れます'}, '行っ': {'いっ': '行った'},
    '抱く': {'だく': '抱く'}, '解く': {'ほどく': '^解く$'}, '割る': {'わる': '割る'}, '蒸す': {'むす': '蒸す'},
    '緩い': {'ゆるい': '緩い'}, '奥深い': {'おくふかい': '奥深い'},
    '間': {'ま': 'いつの間にか'}, '頃': {'ごろ': 'この頃'}, '他': {'ほか': '他の人'}, '良い': {'いい': '良い'},
    '四角い': {'しかくい': '四角い'}, '肌寒い': {'はだざむい': '肌寒い'}, '煙い': {'けむい': '煙い'},
    '二十歳': {'はたち': '二十歳'}, '九十': {'きゅうじゅっ': '九十点'}, '便': {'べん': '鉄道の便'},
    '一歩': {'いっぽ': '一歩'}, '二十分': {'にじゅっぷん': '二十分'}, '数': {'かず': '^数|数[をが]'}, '明日九': {'あしたく': '明日九時'},
    '袋': {'ぶくろ': 'レジ袋'}, '鶏肉': {'とりにく': '鶏肉'}, '札': {'ふだ': '番号札'}, '月日': {'がっぴ': '生年月日'},
    # Gabungan kata yang bunyi awalnya berubah.
    '菓子': {'がし': '和菓子'}, '不足': {'ぶそく': '寝不足|水不足'}, '気味': {'ぎみ': '[りれ]気味'}, '口': {'ぐち': '非常口|登山口'},
    '所': {'じょ': '案内所|診療所|避難所'}, '畑': {'ばたけ': '茶畑'}, '紙': {'がみ': '千代紙'}, '粉': {'こ': '小麦粉'},
    '暮らしむき': {'ぐらしむき': '一人暮らしむき'}, '町': {'ち': '城下町', 'まちょう': '城下町'},
    '物': {'もの': '洗濯物'}, '牛': {'ぎゅうし': '牛たん', 'う': '牛たん'}, '山': {'さん': '富士山'},
    '市場': {'いちば': '市場'}, '米': {'こめ': '米'}, '船': {'ふね': '船に'}, '方': {'ほう': '[いなたの]方', 'かた': '初めての方|番の方'},
    '内海': {'うちうみ': '内海'}, '高原': {'こうげん': '高原'}, '水鳥': {'みずどり': '水鳥'}, '絹糸': {'きぬいと': '絹糸'},
    '朝露': {'あさつゆ': '朝露'}, '帆船': {'はんせん': '帆船'}, '寒気': {'さむけ': '寒気がします|^寒気'},
    '山道': {'やまみち': '山道'}, '麦飯': {'むぎめし': '麦飯'}, '水底': {'みなそこ': '水底'}, '山陰': {'やまかげ': '山陰'},
    '宝物': {'ほうもの': '宝物', 'たからもつ': '宝物'}, '箱': {'はこ': '(?:^|[のは、いにと])箱'}, '御': {'おん': '御社'},
}
tagger = fugashi.Tagger()


def hira(text):
    return ''.join(chr(ord(c) - 96) if 'ァ' <= c <= 'ヶ' else c for c in text or '')


def plain(text):
    return re.sub(r'[^ぁ-ゖー一-龯々]', '', hira(text))


def differences(text, reading):
    """Potongan yang dibaca berbeda: [(kata, bacaan kamus, bacaan aplikasi)]."""
    words = [(w.surface, plain(w.feature.kana) if KANJI.search(w.surface) else plain(w.surface)) for w in tagger(text)]
    full, shown = ''.join(r for _, r in words), plain(reading)
    if full == shown:
        return []
    owner = [i for i, (_, r) in enumerate(words) for _ in r]
    out = []
    for op, a, b, c, d in difflib.SequenceMatcher(None, full, shown, autojunk=False).get_opcodes():
        if op == 'equal' or not owner:
            continue
        first, last = sorted((owner[min(a, len(owner) - 1)], owner[min(max(a, b - 1), len(owner) - 1)]))
        start, end = owner.index(first), len(owner) - owner[::-1].index(last)
        out.append((''.join(w for w, _ in words[first:last + 1]), full[start:end], full[start:a] + shown[c:d] + full[b:end]))
    return out


def main():
    listing = subprocess.run(['node', 'scripts/check-readings.mjs'], capture_output=True, check=True).stdout
    rows, passed, wrong = json.loads(listing), [], collections.OrderedDict()
    for row in rows:
        found = {d for reading in (row['spoken'], row['shown']) for d in differences(row['text'], reading)
                 if not re.search(SAH.get(d[0], {}).get(d[2], '(?!)'), row['text'])}
        if not found:
            passed.append(row['mark'])
        for item in found:
            wrong.setdefault(item, []).append(row)
    for (word, dictionary, shown), where in wrong.items():
        print(f"{word}: aplikasi {shown}, kamus {dictionary}, {len(where)}x, {where[0]['at']}: {where[0]['text'][:40]}")
    with open(OUT, 'w', encoding='utf8') as file:
        json.dump({'lulus': sorted(set(passed))}, file, indent=0)
        file.write('\n')
    print(f'{len(rows)} teks, {len(rows) - len(passed)} berbeda')
    return 1 if wrong else 0


if __name__ == '__main__':
    sys.exit(main())
