"""Soal Latihan partikel (Ulangan > Pola): kalimat Paw N5 dengan satu partikel ditutup, empat pilihan.

Barisnya dikurasi satu per satu: [kalimat dengan 【partikel】, tiga pengecoh]. Kalimatnya harus sudah ada di Paw (arti dan
rekamannya ikut dari sana), dan nomor Paw-nya dicari sendiri: Paw pertama yang memakai kalimat itu.

Aturan pengecoh: kalimatnya harus salah bagi pembaca mana pun, bukan hanya lain artinya. Yang tidak boleh berpasangan
diperiksa `scripts/check-partikel.mjs`: は dengan が, に dengan へ di kalimat bergerak, を dengan が di すき, 分かる, dan
sejenisnya, に dengan から di 習う dan もらう. は hanya boleh jadi pengecoh sesudah kata tanya (どこは selalu
salah), karena di kalimat lain は sering ikut benar.

Jalankan sendiri: python3 tools/content-generator/partikel.py (atau lewat build.py).
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
LAST_PAW = 48

ROWS = {
    'は': ('をにへ', """
これ【】じしょです それ【】えんぴつです あれ【】ノートです そのペン【】ボールペンです じしょ【】どれですか
このかばん【】大きいです このパン【】まずいです ラーメン【】おいしいです カレー【】からいです この店【】にぎやかです
トイレ【】どこですか エレベーター【】どこですか おとうと【】六さいです たんじょうび【】何月ですか
母【】毎朝五時に起きます 父【】毎朝コーヒーを飲みます 休み【】いつですか 色【】何ですか きのう【】雨でした
天気【】晴れじゃなかったです 旅行【】とても楽しかったです その公園【】大きくてきれいです 店長【】えいごが上手です
私【】テニスが下手です しゅみ【】サッカーを見ることです"""),
    'が': ('をにへ', """
この店はラーメン【】おいしいです スーパーはくだもの【】安いです ねこ【】います いぬ【】います 男の子【】います
女の子【】います いすの下にねこ【】います あたま【をにと】痛いです のど【をにと】痛いです おなか【をにと】痛いです 熱【】あります
私はテニス【をにと】下手です 友だちは料理【をにと】上手です 今雨【】降っています 外は雪【】降っています
トイレ【をへの】ありますか テレビ【をへの】あります れいぞうこ【をへの】あります おふろ【をへの】ありますか
この部屋は窓【をへの】あります つくえの上に本【をへの】あります 明日しけん【をへの】あります
まっすぐ行くと、橋【をへの】あります 着物を着たこと【をへの】あります
私はおこのみやき【にとで】すきです 海【にとの】すきです 夏と冬とどちら【はにへ】すきですか
今なに【はにへ】いちばんほしいですか 日本語【にへの】分かりますか かんじ【にへの】あまり分かりません"""),
    'を': ('にへの', """
パン【】ください 魚【】食べます 肉【】食べます カレー【】食べますか おべんとう【】食べますか 毎朝コーヒー【】飲みます まいばんお茶【】飲みます
毎日野菜【】食べます ときどきテレビ【】見ます あまり本【】読みません パンとたまご【】食べます 窓【】開けてください
ドア【】開けてください 本【】見てください 先生に日本語【】習います ひらがなで名前【】書きます
この本【】借りてもいいですか 日本語のじしょ【】持っています その人の名前【】知っています 食事の前に薬【】飲みます
私は父にカメラ【】もらいました ほかになに【はへの】買いますか 着物【】着ている人は妹です 雨の時、窓【】閉めます"""),
    'に': ('をへの', """
六時【】食べます まいばん十時【】寝ます 毎朝六時【】起きます 昼【をへが】カレーを食べます 母は毎朝五時【】起きます
ホテル【をへから】とまりました 毎朝何時【はをへ】起きますか
トイレは左【をへから】あります だいどころは右【をへから】あります エレベーターは入口の近く【をへの】あります
ねこは部屋【でをから】います つくえの上【でをへ】本があります いすの下【でをへ】ねこがいます にわ【でをへ】いぬがいます
店【でをへ】お客さんがたくさんいます 私はこの町【でをから】住んでいます
どこ【はをで】行きますか としょかん【でをの】行きます 今日ぎんこう【でをの】行きます ゆうびんきょく【でをの】行きます
電車で学校【でをの】行きます 駅で電車【をでから】乗ります 八時に駅【をでから】着きます
先生【をへで】日本語を習います 私は父【をへで】カメラをもらいました 友だち【をでまで】チョコレートをあげます
ここ【をがの】座ってください もう夜【をへから】なりました"""),
    'で': ('をにへ', """
電車【とをに】学校に行きます タクシー【とをに】家に帰ります 自転車【とをに】公園に行きます ひこうき【とをに】日本に行きます
なに【はをの】行きますか
としょかん【】勉強します 駅【】電車に乗ります それでは駅【】会いましょう 駅【】待ちました 薬屋【】薬を買いました
父はかいしゃ【】働きます ここ【】写真をとってもいいですか おとうとは部屋【】まんがを読んでいます
本屋【】ざっしを読んでいます この店【】カードを使うことができます お祭り【】花火を見たことがあります
子どもの時、外【】よくあそびました 雨が降ったら、家【】映画を見ましょう
ひらがな【をへが】名前を書きます 友だちとえいご【にへの】話します"""),
    'へ': ('をでの', """
病院【】行きます 今日病院【】行きます むら【】帰ります 明日大使館【】行きます らいしゅうみやじま【】行きたいです
外【】行かないでください お城【】行ったことがあります おてら【】行ったことがあります
家へ帰る時、スーパー【】行きます 雨が降っても、岡山【】行きます 友だちはきょうと【】行くと言いました
町【でがの】行きます 東口を出て、本通り【でがの】行きます"""),
    'と': ('をへに', """
友だち【】公園に行きます 母【】店に行きます パン【】たまごを食べます フェリー【】船は別です
夏【】冬とどちらがすきですか 電車【】バスとどちらがはやいですか コーヒー【】お茶とどちらがすきですか
友だち【をにの】行きます かぞく【をにの】行きます だれ【はをに】行きますか かぞく【へにの】食べます
公園に木【をへで】はっぱがあります 公園に大人【をへで】赤ちゃんがいます"""),
    'の': ('をにへ', """
リナさん【】あにです リナさん【】かぞくです リナさんは私【】友だちです つくえ【】上に本があります
いす【】下にねこがいます 家【】後ろににわがあります テレビ【】よこにテーブルがあります
エレベーターは入口【】近くにあります みどり【】シャツです これは茶色【】くつです きのう【】天気は雨でした
今日【】天気はよくないです 日本語【】じしょを持っています 駅【】前で待っています その人【】名前を知っています
食事【】前に薬を飲みます お茶【】ほうがすきです
このことば【をへで】いみは何ですか さくら【をへで】花にさわらないでください"""),
    'から': ('をので', """
駅【】来ます 学校【】来ます 妹は公園【】来ます 先生はむら【】来ます どこ【はをで】来ますか インドネシア【】来ました
空港【】来ました 外国【】来ました
土曜日【をへに】日曜日までです 夏休みは八月【をへに】です 夏休みはいつ【はをに】ですか
火曜日【をへの】木曜日まで休みます 店は午前十時【をへの】午後八時までです"""),
}


def split(text):
    return re.findall('まで|から|.', text)


def sentences(root):
    """Kalimat Paw ke (nomor Paw pertama, arti)."""
    found = {}

    def add(number, jp, meaning):
        if isinstance(jp, str) and isinstance(meaning, dict) and {'id', 'en'} <= set(meaning):
            found.setdefault(jp.rstrip('。'), (number, {'id': meaning['id'], 'en': meaning['en']}))

    for number in range(1, LAST_PAW + 1):
        with open(os.path.join(root, f'paw-{number:02d}.json'), encoding='utf-8') as f:
            paw = json.load(f)
        for step in paw['steps']:
            for card in step['cards']:
                for example in card.get('examples', []):
                    add(number, example.get('jp'), example.get('meaning'))
            for exercise in step['exercises']:
                if exercise['kind'] in ('read', 'listen'):
                    for line in exercise['lines']:
                        add(number, line.get('jp'), line.get('meaning'))
                elif exercise['kind'] == 'drill' and exercise.get('tokens'):
                    add(number, ''.join(exercise['tokens']), exercise.get('meaning'))
    return found


def build(root):
    known = sentences(root)
    rows = []
    for particle, (default, text) in ROWS.items():
        for marked in text.split():
            before, wrong, after = re.fullmatch('(.*)【(.*)】(.*)', marked).groups()
            sentence = before + particle + after
            if sentence not in known:
                raise SystemExit(f'partikel.py: kalimat bukan kalimat Paw 1 sampai {LAST_PAW}: {sentence}')
            number, meaning = known[sentence]
            rows.append({'paw': f'paw-{number:02d}', 'particle': particle, 'before': before, 'after': after,
                         'wrong': split(wrong or default), 'meaning': meaning})
    order = list(ROWS)
    rows.sort(key=lambda row: (order.index(row['particle']), row['paw']))
    with open(os.path.join(root, 'partikel.json'), 'w', encoding='utf-8') as f:
        json.dump(rows, f, ensure_ascii=False, indent=2)
        f.write('\n')
    return rows


if __name__ == '__main__':
    import collections
    done = build(os.path.join(HERE, '..', '..', 'content'))
    print(len(done), dict(collections.Counter(row['particle'] for row in done)))
