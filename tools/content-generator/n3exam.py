"""Simulasi N3 (docs/Rancangan_Ujian_atum.md): bentuknya sama dengan Simulasi N4 (n4exam.py), dengan tiga bagian
(Kosakata dan huruf, Tata bahasa dan membaca, Mendengar) dan contoh soal.

Menguji Paw 85 sampai 156 (Osaka, Kyoto, dan Nagoya). Kanji hanya kanji pembawa Paw 1 sampai 156; bentuk salah di soal
tulis kanji boleh memakai kanji lain, asal bukan kata sungguhan. Pengecoh tata bahasa harus salah secara tata bahasa
atau arti, bukan sekadar kurang lazim. Menulis content/simulasi-n3.json.
"""

import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from n5exam import ROOT, check, dengar, load_paws, q, render, susun, ucap  # noqa: E402

FIRST_PAW, LAST_PAW = 97, 168

SECTIONS = [
    {
        'id': 'kosakata',
        'minutes': 15,
        'kinds': {'baca': 4, 'tulis': 3, 'konteks': 4, 'semakna': 2, 'penggunaan': 2},
    },
    {
        'id': 'tatabahasa',
        'minutes': 30,
        'kinds': {'pilih': 7, 'susun': 4, 'paragraf': 4, 'teks': 3, 'info': 2},
    },
    {
        'id': 'mendengar',
        'minutes': 15,
        'kinds': {'tugas': 3, 'poin': 3, 'situasi': 3, 'tanggapan': 4},
    },
]

PARAGRAPH = '\n'.join([
    '先月 おおさかから 京都へ ひっこしました。',
    '京都に 住んで（１）、古い 文化の 良さが わかるように なりました。',
    '休みの 日は 近くを 歩く（２）、新しい 発見が あります。',
    '忙しい 日も ありますが、この 町での 生活は わたし（３）大切な 経験です。',
    'これからも いろいろな 場所を たずねる（４）。',
])
MEMO = '\n'.join([
    '社員の みなさんへ',
    '来週 火曜日の 午後 二時から 予定して いた 会議は、水曜日の 午前 十時に 変更に なりました。',
    'また、発表の 資料は 前日の 夕方までに 出して ください。',
    'なお、当日は べつの 会議室に かわる ため、入口の 案内を 見てから 入って ください。',
    '出られない 人は、今週中に かならず れんらくして ください。',
])
NOTICE = '\n'.join([
    'わたしは 去年まで、毎朝 駅まで バスで 通って いました。',
    '歩くと 二十五分くらい かかる ため、ずっと 遠い と 思って いたのです。',
    'ところが、ある 日 バスが こんで いて 乗れず、しかたなく 歩く ことに しました。',
    'すると、道の とちゅうに 静かな 公園や 古い パン屋が ある ことに 気づきました。',
    'いらい、雨の 日を のぞいて、できるだけ 歩いて 駅へ 行く ように して います。',
    '朝 少し 早く 起きなければ ならないのは 大変ですが、その おかげで 気分も よく なりました。',
    'これからも、この 習慣を 続けて いきたいと 思います。',
])
PRICES = '\n'.join([
    '市民 はくぶつかん ご案内',
    '① おとな　1,000円',
    '② 学生　600円',
    '③ 子ども　300円',
    '※ 休み：毎週 月曜日（しゅくじつの 場合は 次の 日）',
    '※ 十人以上の グループは、一人 200円 安く なります。',
    '※ 午後 四時からの 入場は 全員 100円 安く なります（グループわりびきとは いっしょに 使えません）。',
])

# Bagian 1. `mark` bagian kalimat yang bergaris; `key` kata Paw (kana) yang diuji.
SET_A = [
    q('baca', '日本の 文化を 大学で 研究して います。', ['けんきゅう', 'けんきゅ', 'げんきゅう', 'けんぎゅう'], [112],
      '研究', 'けんきゅう'),
    q('baca', '予定の 変更が あったら、すぐ 知らせて ください。', ['へんこう', 'へんごう', 'へんこ', 'べんこう'], [133],
      '変更', 'へんこう'),
    q('baca', '駅まで 徒歩で 五分くらいです。', ['とほ', 'とうほ', 'どほ', 'とぶ'], [144], '徒歩', 'とほ'),
    q('baca', '十一月に なると、山の 紅葉が きれいです。', ['こうよう', 'べには', 'こうは', 'くよう'], [115],
      '紅葉', 'こうよう'),
    q('tulis', 'あしたの かいぎの しりょうを よみます。', ['資料', '資科', '次料', '資斜'], [99], 'しりょう', 'しりょう'),
    q('tulis', 'えきに とうちゃくしました。', ['到着', '到差', '倒着', '到著'], [133], 'とうちゃく', 'とうちゃく'),
    q('tulis', 'むかしの けいけんが やくに たちました。', ['経験', '軽験', '経険', '径験'], [92], 'けいけん'),
    q('konteks', 'この 店の 料理は 安いのに、（　）が とても いいです。', ['ひんしつ', 'しゅるい', 'ぶっか', 'きんがく'], [90],
      key='ひんしつ'),
    q('konteks', '駅で むかしの 友だちに（　）会いました。', ['ぐうぜん', 'かならずしも', 'わざわざ', 'めったに'], [136],
      key='ぐうぜん'),
    q('konteks', '長い 仕事の あとで、ようやく 作品が（　）しました。', ['かんせい', 'えんき', 'ふそく', 'ちこく'], [140],
      key='かんせい'),
    q('konteks', 'お客さまからの（　）には、ていねいに 答えます。', ['くじょう', 'きげん', 'てんきん', 'けっせき'], [99],
      key='くじょう'),
    q('semakna', 'きょうは わざわざ 来なくても いいです。',
      ['きょうは 来る ことは ないです。', 'きょうは 来る べきです。', 'きょうは 来る わけには いきません。',
       'きょうは 来た ばかりです。'],
      [98]),
    q('semakna', 'この 町は むかしに くらべて 静かに なりました。',
      ['むかしより この 町の ほうが 静かです。', 'むかしの ほうが 今より 静かでした。',
       'むかしも 今も おなじくらい 静かです。', 'この 町は いつも にぎやかです。'],
      [106]),
    q('penggunaan', 'かならずしも',
      ['高い 物が かならずしも いいとは かぎりません。', '明日の 会議には かならずしも 出席して ください。',
       '彼は 毎朝 かならずしも 七時に 起きます。', 'こんなに 努力したから、かならずしも 合格できるでしょう。'],
      [90, 121], key='かならずしも'),
    q('penggunaan', 'さいちゅう',
      ['会議の さいちゅうに、急に 電話が なりました。', '部屋の さいちゅうに、大きな つくえが あります。',
       '駅に 着いた さいちゅうに、友だちに 会いました。', '本屋と 学校の さいちゅうに、公園が あります。'],
      [102], key='さいちゅう'),
]

# Bagian 2.
SET_A_2 = [
    q('pilih', 'きのうは 朝ごはんを 食べ（　）、会社へ 行きました。', ['ずに', 'なくて', 'ように', 'ために'], [86]),
    q('pilih', 'わたし（　）、かぞくと のんびり 過ごす 時間が いちばん 大切です。', ['にとって', 'について', 'によって', 'に対して'],
      [87]),
    q('pilih', 'いくら 忙しくても、約束の 時間は 守る（　）です。', ['べき', 'わけ', 'ふり', 'くせ'], [87]),
    q('pilih', 'この 歌は 聞けば 聞く（　）、好きに なります。', ['ほど', 'ばかり', 'まま', 'きり'], [88]),
    q('pilih', '長い 休みに なって、かぞくに 会いたくて（　）。', ['たまりません', 'かまいません', 'いけません', 'すみません'], [89]),
    q('pilih', '外へ 出た（　）、強い 雨が ふりだしました。', ['とたんに', 'ついでに', 'わりに', 'かわりに'], [102]),
    q('pilih', 'あしたは 大切な 試験が あるので、休む（　）。', ['わけには いきません', 'わけが ありません', 'ことは ありません',
      'はずが ありません'], [104]),
    susun('この 町は', ['住めば', '住む', 'ほど', '好きに'], 'なります。', [88]),
    susun('あしたは', ['たとえ', '雨が', 'ふっても', '山へ'], '行く つもりです。', [107]),
    susun('この 仕事は 給料が', ['経験に', 'おうじて', 'かわる', 'ことに'], 'なって います。', [85, 133]),
    susun('かれは', ['知らない', 'ふりを', 'して', '部屋を'], '出て 行きました。', [100]),
    q('paragraf', '（１）', ['はじめて', 'ばかり', 'おいて', 'しまって'], [109], passage=PARAGRAPH),
    q('paragraf', '（２）', ['たびに', 'くせに', 'とたん', 'ばかり'], [92], passage=PARAGRAPH),
    q('paragraf', '（３）', ['にとって', 'にそって', 'にむけて', 'にくらべて'], [87], passage=PARAGRAPH),
    q('paragraf', '（４）', ['つもりです', 'わけが ないです', 'ことは ないです', 'くせに'], [97], passage=PARAGRAPH),
    q('teks', '会議に 出る 人は、どう しなければ なりませんか。',
      ['火曜日の 夕方までに 資料を 出す。', '水曜日の 午前 十時に 資料を 出す。',
       '今週中に かならず れんらくする。', '火曜日の 午後 二時に 会議室へ 行く。'], [99, 133], passage=MEMO),
    q('teks', 'この 人が 初めて 駅まで 歩いたのは、どうしてですか。',
      ['バスが こんで いて 乗れなかったから。', '古い パン屋に 行きたかったから。',
       '朝の 気分を よく したかったから。', 'バスより 歩く ほうが 早かったから。'], [86, 109], passage=NOTICE),
    q('teks', 'この 人の 最近の 生活に ついて、合って いるのは どれですか。',
      ['雨が ふらない 日は なるべく 歩いて 行く。', '雨の 日でも 毎日 歩いて 駅へ 行く。',
       '朝 早く 起きるのは ぜんぜん 大変ではない。', '今は 毎朝 バスで 駅まで 通って いる。'], [109, 140], passage=NOTICE),
    q('info', '午後 四時半に おとな 二人と 学生 一人で 行きます。みんなで いくらですか。',
      ['2,300円', '2,600円', '2,500円', '2,000円'], [106, 133], passage=PRICES),
    q('info', '午後 四時半に 学生 十人で 行きます。いちばん 安い 買い方で、みんなで いくらですか。',
      ['4,000円', '3,000円', '5,000円', '6,000円'], [106, 133], passage=PRICES),
]

# Bagian 3. Rekaman diputar sekali; pertanyaan tampil lebih dulu. Teks rekaman dalam kana.
SET_A_3 = [
    dengar('tugas', 'ミコさんは これから まず 何を しますか。',
           ['資料を コピーする', '会議室を 予約する', 'メールを 送る', 'お茶を 入れる'], [93, 99], [
        ('guide', 'ミコさん、かいぎの じゅんびは どうですか。'),
        ('miko', 'かいぎしつの よやくは もう おわりました。'),
        ('guide', 'ありがとう。じゃあ、まず しりょうを じゅうぶ コピーして ください。その あとで メールを おくりましょう。'),
        ('miko', 'わかりました。すぐ コピーします。'),
    ]),
    dengar('tugas', 'エースさんは 駅へ 行く ついでに 何を しますか。',
           ['手紙を 出す', 'きっぷを 買う', 'ぎゅうにゅうを 買う', '本を 返す'], [93], [
        ('ace', 'これから えきまで いって きます。'),
        ('mochi', 'あ、えきへ いく ついでに、ポストに てがみを だして くれませんか。'),
        ('ace', 'いいですよ。ぎゅうにゅうも かって きましょうか。'),
        ('mochi', 'ぎゅうにゅうは まだ あるので、だいじょうぶです。'),
    ]),
    dengar('tugas', '二人は いつ 紅葉を 見に 行きますか。',
           ['次の 日曜日', '今週の 土曜日', '今週の 日曜日', '次の 土曜日'], [115], [
        ('atum', 'もみじを みに いきませんか。こんしゅうの どようびは どうですか。'),
        ('miko', 'どようびは しごとが あるんです。にちようびは あめみたいですよ。'),
        ('atum', 'じゃあ、つぎの どようびは？'),
        ('miko', 'つぎの どようびは ようじが あります。つぎの にちようびなら あいて いますよ。'),
        ('atum', 'わかりました。じゃあ、その ひに しましょう。'),
    ]),
    dengar('poin', 'モチさんは どうして 新しい 仕事を 選びましたか。',
           ['好きな 分野だったから', '給料が 高かったから', '家から 近かったから', '休みが 多かったから'], [87, 133], [
        ('atum', 'モチさん、あたらしい かいしゃは どうですか。'),
        ('mochi', 'いえから すこし とおいんですが、ずっと やりたかった しごとなので、まいにち たのしいです。'),
        ('atum', 'きゅうりょうも よさそうですね。'),
        ('mochi', 'きゅうりょうは まえと あまり かわりませんが、やりがいが あるので えらびました。'),
    ]),
    dengar('poin', 'ミコさんは どうして コンサートに 行けませんでしたか。',
           ['急な 仕事が 入ったから', 'チケットを 忘れたから', 'かぜを ひいたから', '電車が 止まったから'], [97, 102], [
        ('ace', 'ミコさん、きのうの コンサートは どうでしたか。'),
        ('miko', 'それが、いく つもりだったのに、きゅうに しごとが はいって しまったんです。'),
        ('ace', 'それは ざんねんでしたね。'),
    ]),
    dengar('poin', 'エースさんは この 町の 何が いちばん 気に入って いますか。',
           ['静かで 歩きやすい こと', '店が 多い こと', 'やちんが 安い こと', '駅が 大きい こと'], [106, 109], [
        ('mochi', 'エースさん、きょうとの せいかつには なれましたか。'),
        ('ace', 'はい。みせは まえの まちの ほうが おおかったですが、ここは しずかで あるきやすいのが いちばん すきです。'),
        ('mochi', 'いいですね。こんど あそびに いきますね。'),
    ]),
    ucap('situasi', 'どうりょうが 重そうな 箱を 運んで います。手伝いたいです。',
         ['よかったら、てつだいましょうか。', 'はこを もって ください。', 'てつだって もらえますか。'], [97, 99]),
    ucap('situasi', '約束に すこし おくれて しまいました。友だちに 話します。',
         ['おくれて すみません。おまたせしました。', 'はやく きて ください。', 'まにあって よかったです。'], [95, 103]),
    ucap('situasi', '会議の 日程を 変更しても いいか、じょうしに 聞きます。',
         ['にっていを へんこうしても かまいませんか。', 'にっていを へんこうする べきです。',
          'にっていは へんこうする ことは ないです。'], [97, 133]),
    ucap('tanggapan', '', ['はい、ぜひ おねがいします。', 'いいえ、きのう かいぎでした。', 'はい、そうです。'], [99],
         [('miko', 'こんどの かいぎの しりょう、いっしょに かくにんしませんか。')]),
    ucap('tanggapan', '', ['あ、ほんとうだ。すぐ けします。', 'はい、つけた ままに します。', 'いいえ、つけっぱなしです。'], [94],
         [('ace', 'あれ、へやの でんきが つけっぱなしですよ。')]),
    ucap('tanggapan', '', ['ありがとう、たすかります。', 'いいえ、きのう いきました。', 'はい、かって きます。'], [93],
         [('mochi', 'コンビニへ いく ついでに、のみものを かって きましょうか。')]),
    ucap('tanggapan', '', ['そんな こと ありませんよ。', 'はい、じょうずです。', 'どういたしまして。'], [107],
         [('atum', 'にほんご、ほんとうに じょうずに なりましたね。')]),
]

# Contoh soal: selalu terbuka, tanpa nilai. Butirnya tidak dipakai di set ujian.
SAMPLES = [
    q('baca', 'この 町には 古い 歴史が あります。', ['れきし', 'れきじ', 'りきし', 'れくし'], [121], '歴史'),
    q('tulis', 'さいごまで あきらめずに つづけます。', ['最後', '取後', '最復', '最俊'], [108], 'さいご', 'さいご'),
    q('konteks', '毎朝 早く 起きる ようにして、生活の（　）を つくりました。', ['きそく', 'りゆう', 'けっか', 'にってい'], [87],
      key='きそく'),
    q('penggunaan', 'わざわざ',
      ['遠くから わざわざ 来て くれて、ありがとう。', 'あしたは わざわざ 雨が ふります。',
       'この 料理は わざわざ 甘いです。', 'きのう わざわざ 駅が ありました。'],
      [98], key='わざわざ'),
]


def _shift12(questions):
    return [{**question, 'paws': [p + 12 for p in question['paws']]} for question in questions]


def build():
    taught, words = load_paws(LAST_PAW)
    set_a = _shift12(SET_A)
    set_a_2 = _shift12(SET_A_2)
    set_a_3 = _shift12(SET_A_3)
    samples = _shift12(SAMPLES)
    problems = []

    def run(question, where):
        return check(question, where, taught, words, FIRST_PAW, LAST_PAW)

    parts = [(SECTIONS[0], set_a), (SECTIONS[1], set_a_2), (SECTIONS[2], set_a_3)]
    for section, questions in parts:
        counts = {}
        for i, question in enumerate(questions, 1):
            problems += run(question, f'set a {section["id"]} soal {i}')
            counts[question['kind']] = counts.get(question['kind'], 0) + 1
        if counts != section['kinds']:
            problems.append(f'jumlah jenis soal {section["id"]} {counts}, seharusnya {section["kinds"]}')
    for i, question in enumerate(samples, 1):
        problems += run(question, f'contoh {i}')
    used = {(question['text'], question['mark']) for question in set_a + set_a_2}
    if any((question['text'], question['mark']) in used for question in samples):
        problems.append('contoh soal tidak boleh sama dengan soal ujian')
    if problems:
        raise SystemExit('Simulasi N3:\n  ' + '\n  '.join(problems))
    return {
        'id': 'simulasi-n3',
        'sections': [{'id': s['id'], 'minutes': s['minutes']} for s in SECTIONS],
        'sets': [{'id': 'a', 'sections': {
            'kosakata': render(set_a, 'n3-a-kosakata'),
            'tatabahasa': render(set_a_2, 'n3-a-tatabahasa'),
            'mendengar': render(set_a_3, 'n3-a-mendengar'),
        }}],
        'samples': [{**entry, 'section': 'kosakata'} for entry in render(samples, 'n3-contoh')],
    }


def write(root=ROOT):
    with open(os.path.join(root, 'simulasi-n3.json'), 'w', encoding='utf-8') as f:
        json.dump(build(), f, ensure_ascii=False, indent=2)
        f.write('\n')


if __name__ == '__main__':
    write(sys.argv[1] if len(sys.argv) > 1 else ROOT)
    print('content/simulasi-n3.json ditulis')
