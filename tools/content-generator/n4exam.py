"""Simulasi N4 (docs/Rancangan_Ujian_atum.md): bentuknya sama dengan Simulasi N5 (n5exam.py), ditambah soal
pemakaian kata (`penggunaan`) di bagian 1 seperti JLPT N4 asli.

Menguji Paw 37 sampai 84 (Okayama dan Kobe). Kanji hanya kanji pembawa Paw 1 sampai 84; bentuk salah di soal tulis
kanji boleh memakai kanji lain, asal bukan kata sungguhan. Pengecoh tata bahasa harus salah secara tata bahasa atau
arti, bukan sekadar kurang lazim. Menulis content/simulasi-n4.json.
"""

import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from n5exam import ROOT, check, dengar, load_paws, q, render, susun, ucap  # noqa: E402

FIRST_PAW, LAST_PAW = 49, 96

SECTIONS = [
    {
        'id': 'kosakata',
        'minutes': 12,
        'kinds': {'baca': 4, 'tulis': 3, 'konteks': 4, 'semakna': 2, 'penggunaan': 2},
    },
    {
        'id': 'tatabahasa',
        'minutes': 25,
        'kinds': {'pilih': 7, 'susun': 4, 'paragraf': 4, 'teks': 3, 'info': 2},
    },
    {
        'id': 'mendengar',
        'minutes': 15,
        'kinds': {'tugas': 3, 'poin': 3, 'situasi': 3, 'tanggapan': 4},
    },
]

PARAGRAPH = '\n'.join([
    '先月 神戸に ひっこしました。',
    '町は まだ よく わかりません。（１）、となりの 人は 親切です。',
    'ごみは 朝 八時（２）出します。',
    '朝は 忙しいので、前の 日の 夜に 出す（３）して います。',
    'はやく この 町に なれる（４）です。',
])
MEMO = '\n'.join([
    'ミコさんへ',
    'きょう にもつが とどきます。',
    'わたしは 七時まで いません。',
    'うけとって もらえませんか。',
])
NOTICE = '\n'.join([
    'お知らせ',
    '三日に 公園の そうじを します。',
    '九時に 公園に 来て ください。',
    '雨の 場合は 十日に なります。',
])
PRICES = '\n'.join([
    'レンタサイクル',
    '① 二時間まで　500円',
    '② 四時間まで　800円',
    '③ 一日　1,200円',
    '※ 学生は 100円 安く なります。',
])

# Bagian 1. `mark` bagian kalimat yang bergaris; `key` kata Paw (kana) yang diuji.
SET_A = [
    q('baca', '旅館に 荷物を 置いて、町を 歩きました。', ['りょかん', 'りょうかん', 'りょがん', 'りょうがん'], [41],
      '旅館', 'りょかん'),
    q('baca', '急に 雨が ふりだしました。', ['きゅうに', 'きょうに', 'いそに', 'きゅに'], [72], '急に', 'きゅうに'),
    q('baca', '駅で 乗り場を 聞きました。', ['のりば', 'のりじょう', 'じょうば', 'のりは'], [37], '乗り場', 'のりば'),
    q('baca', '夜の 山道は 危険です。', ['きけん', 'きげん', 'ききん', 'けけん'], [76], '危険', 'きけん'),
    q('tulis', '窓を あけて ください。', ['開けて', '閉けて', '開て', '間けて'], [41], 'あけて'),
    q('tulis', 'あしたの よていを ノートに 書きました。', ['予定', '矛定', '予宅', '予走'], [43], 'よてい', 'よてい'),
    q('tulis', 'この かばんは おもすぎます。', ['重すぎます', '量すぎます', '重ぎます', '動すぎます'], [49], 'おもすぎます',
      'おもすぎます'),
    q('konteks', 'けさ（　）、学校に おくれました。', ['ねぼうして', 'ほめて', 'よやくして', 'あんないして'], [75],
      key='ねぼうして'),
    q('konteks', 'じしんの ときは、高い 所へ（　）ください。', ['にげて', 'すてて', 'あずかって', 'かよって'], [76],
      key='にげて'),
    q('konteks', 'さいふを 電車で（　）しまいました。', ['おとして', 'とどけて', 'むかえて', 'ためして'], [42],
      key='おとして'),
    q('konteks', 'この くつは かるくて、とても（　）です。', ['はきやすい', 'われやすい', 'もちにくい', 'にがい'], [50],
      key='はきやすい'),
    q('semakna', 'あの 店は いつも こんで います。',
      ['あの 店は いつも 人が 多いです。', 'あの 店は いつも 人が 少ないです。', 'あの 店は いつも 静かです。',
       'あの 店は いつも 休みです。'],
      [51]),
    q('semakna', 'この アプリは つかいやすいです。',
      ['この アプリは 便利です。', 'この アプリは ふべんです。', 'この アプリは 高いです。', 'この アプリは 新しいです。'],
      [40, 50]),
    q('penggunaan', 'ぴったり',
      ['この ふくは サイズが ぴったりです。', 'かぜが ぴったり なおりました。',
       'しごとが 終わって、ぴったり しました。', 'あしたの テストは ぴったり やさしいでしょう。'],
      [49], key='ぴったり'),
    q('penggunaan', 'まにあう',
      ['走ったので、電車に まにあいました。', 'かぜが まにあって、学校を 休みました。', 'この ケーキは あまくて まにあいます。',
       '友だちに まにあって うれしかったです。'],
      [74], key='まにあう'),
]

# Bagian 2.
SET_A_2 = [
    q('pilih', '日本語が 話せる（　）、毎日 れんしゅうして います。', ['ように', 'ために', 'ながら', 'のは'], [47]),
    q('pilih', 'さいふを 電車の 中に わすれて（　）。', ['しまいました', 'おきました', 'みました', 'あります'], [42]),
    q('pilih', 'わたしは 先生に ほめ（　）。', ['られました', 'れました', 'ました', 'ませんでした'], [52]),
    q('pilih', 'すみません、駅までの 道を おしえて（　）。', ['いただけませんか', 'いただきませんか', 'もらいませんか', 'あげませんか'],
      [59]),
    q('pilih', 'この 道を まっすぐ 行けば、駅に つく（　）です。', ['はず', 'ため', 'ばかり', 'まま'], [65]),
    q('pilih', 'この パンは けさ 作った（　）なので、やわらかいです。', ['ばかり', 'あいだ', 'ように', 'かわりに'], [60]),
    q('pilih', '暗く ならない（　）、帰りましょう。', ['うちに', 'あいだ', 'まえに', 'ばかり'], [82]),
    susun('これは', ['せかいじゅうの', '人に', '読まれて', 'いる'], '本です。', [53]),
    susun('駅に ついたら、母から', ['電話を', 'する', 'ように', '言われ'], 'ました。', [65]),
    susun('あした', ['雨が', 'ふったら', 'どうするか', 'まだ'], '決めて いません。', [55]),
    susun('ねる', ['まえに', '窓を', 'しめる', 'ように'], 'して います。', [62]),
    q('paragraf', '（１）', ['でも', 'だから', 'それに', 'それで'], [41], passage=PARAGRAPH),
    q('paragraf', '（２）', ['までに', 'まで', 'あいだ', 'ばかり'], [63], passage=PARAGRAPH),
    q('paragraf', '（３）', ['ように', 'ために', 'ばかり', 'まま'], [62], passage=PARAGRAPH),
    q('paragraf', '（４）', ['と いい', 'ばかり', 'まま', 'ながら'], [84], passage=PARAGRAPH),
    q('teks', 'ミコさんは 何を たのまれましたか。',
      ['にもつを うけとる', 'にもつを 送る', '七時に 来る', '仕事を する'], [52, 64], passage=MEMO),
    q('teks', 'この 人は どうして うけとれませんか。',
      ['家に いないから', 'にもつが 重いから', '七時に ねるから', '家が 遠いから'], [38, 65], passage=MEMO),
    q('teks', '雨の 日は どう なりますか。', ['十日に する', '午後に する', '中止に なる', '三日に する'], [73, 76],
      passage=NOTICE),
    q('info', '学生の ミコさんは 一時から 四時まで 借ります。いくらですか。',
      ['700円', '800円', '400円', '1,100円'], [46, 63], passage=PRICES),
    q('info', 'エースさんは 十時から 七時まで 借ります。学生では ありません。いくらですか。',
      ['1,200円', '1,100円', '800円', '1,300円'], [46, 63], passage=PRICES),
]

# Bagian 3. Rekaman diputar sekali; pertanyaan tampil lebih dulu. Teks rekaman dalam kana.
SET_A_3 = [
    dengar('tugas', 'ミコさんは まず 何を しますか。', ['ごみを 分ける', 'ごみを 出す', 'かいらんばんを 読む', 'へやを そうじする'],
           [62, 63], [
        ('guide', 'ミコさん、ごみは わけてから すてて くださいね。'),
        ('miko', 'あ、すみません。まだ わけて いません。'),
        ('guide', 'もえる ごみは あしたの あさ だして ください。きょうは まず わけて おいて くださいね。'),
        ('miko', 'わかりました。すぐ わけます。'),
    ]),
    dengar('tugas', 'エースさんは 何を 持って 行きますか。',
           ['水と かいちゅうでんとう', '水と ぐんて', 'かいちゅうでんとうと ぐんて', '水だけ'], [76, 77], [
        ('ace', 'あしたの くんれんに、なにを もって いく ひつようが ありますか。'),
        ('guide', 'みずと かいちゅうでんとうを もって きて ください。'),
        ('ace', 'ぐんても ひつようですか。'),
        ('guide', 'ぐんては こちらで よういするので、いりません。'),
    ]),
    dengar('tugas', 'モチさんと アトムさんは 何時に 駅で 会いますか。', ['九時半', '九時', '十時', '十時半'], [45, 60], [
        ('mochi', 'あしたは くじに えきで あいましょうか。'),
        ('atum', 'くじは ちょっと はやいです。じゅうじは どうですか。'),
        ('mochi', 'じゅうじだと でんしゃが こんで いる かもしれません。くじはんは どうですか。'),
        ('atum', 'いいですね。じゃあ、くじはんに しましょう。'),
    ]),
    dengar('poin', 'ミコさんは どうして 学校に おくれましたか。',
           ['電車が 止まったから', 'ねぼうしたから', '雨が ふったから', '道に まよったから'], [37, 75], [
        ('atum', 'ミコさん、けさ どうしたんですか。ねぼうしたんですか。'),
        ('miko', 'いいえ。じこで でんしゃが とまって しまったんです。'),
        ('atum', 'そうだったんですか。たいへんでしたね。'),
    ]),
    dengar('poin', 'エースさんは ひっこしで 何が いちばん 大変でしたか。',
           ['やくしょの 手つづき', 'にもつを 運ぶ こと', 'へやの そうじ', 'かぐを 買う こと'], [61, 62], [
        ('miko', 'エースさん、ひっこしは どうでしたか。'),
        ('ace', 'にもつは ひっこしやさんが はこんで くれたので、らくでした。'),
        ('ace', 'でも、やくしょの てつづきが たいへんでした。ふつかも かかったんです。'),
    ]),
    dengar('poin', 'モチさんは どうして カレーの 店に 行きましたか。',
           ['ならんで いる 人が 多かったから', '店が 休みだったから', 'ラーメンが 高かったから', 'カレーが すきだから'],
           [51], [
        ('atum', 'モチさん、あの ラーメンやは どうでしたか。'),
        ('mochi', 'すごい ぎょうれつだったので、となりの カレーの みせに しました。'),
        ('atum', 'そうですか。ラーメンは こんど いっしょに いきましょう。'),
    ]),
    ucap('situasi', '友だちの 家に 入ります。', ['おじゃまします。', 'おかえりなさい。', 'いってきます。'], [56]),
    ucap('situasi', 'アルバイトから 早く 帰りたいです。店長に 話します。',
         ['きょうは はやく かえらせて いただけませんか。', 'きょうは はやく かえって いただけませんか。',
          'きょうは はやく かえらせられました。'], [54]),
    ucap('situasi', '先生の 荷物が 重そうです。', ['おもちしましょうか。', 'おもちに なりますか。', 'もって ください。'],
         [49, 58]),
    ucap('tanggapan', '', ['いただきます。', 'めしあがって ください。', 'どういたしまして。'], [56, 58],
         [('miko', 'この ケーキ、たべて みて ください。')]),
    ucap('tanggapan', '', ['あ、すみません。すぐ しめます。', 'はい、しめた ままです。', 'いいえ、あけましょう。'], [67],
         [('ace', 'あれ、まどが あいた ままですよ。')]),
    ucap('tanggapan', '', ['いいですね。ぜひ。', 'はい、のぼりました。', 'いいえ、ちがいます。'], [70],
         [('mochi', 'あした、ひまだったら いっしょに やまに のぼりませんか。')]),
    ucap('tanggapan', '', ['はい、さっき とどいた ところです。', 'はい、とどける ところです。', 'いいえ、とどいた ばかりです。'],
         [59, 60], [('atum', 'もう にもつは とどきましたか。')]),
]

# Contoh soal: selalu terbuka, tanpa nilai. Butirnya tidak dipakai di set ujian.
SAMPLES = [
    q('baca', '駅の 近くに 新しい 店が できました。', ['ちかく', 'きんく', 'ちがく', 'こんく'], [37], '近く'),
    q('tulis', 'あしたは はれるでしょう。', ['晴れる', '暗れる', '晴る', '清れる'], [45], 'はれる', 'はれる'),
    q('konteks', 'かぜを ひいたので、くすりを（　）。', ['のみました', 'たべました', 'かけました', 'あらいました'], [45]),
    q('penggunaan', 'せっかく',
      ['せっかく 岡山に 来たので、もっと 見て みたいです。', 'せっかく 雨が ふって います。', 'あの 人は せっかく 来ません。',
       'せっかく 学校へ 行きます。'],
      [44], key='せっかく'),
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
        raise SystemExit('Simulasi N4:\n  ' + '\n  '.join(problems))
    return {
        'id': 'simulasi-n4',
        'sections': [{'id': s['id'], 'minutes': s['minutes']} for s in SECTIONS],
        'sets': [{'id': 'a', 'sections': {
            'kosakata': render(set_a, 'n4-a-kosakata'),
            'tatabahasa': render(set_a_2, 'n4-a-tatabahasa'),
            'mendengar': render(set_a_3, 'n4-a-mendengar'),
        }}],
        'samples': [{**entry, 'section': 'kosakata'} for entry in render(samples, 'n4-contoh')],
    }


def write(root=ROOT):
    with open(os.path.join(root, 'simulasi-n4.json'), 'w', encoding='utf-8') as f:
        json.dump(build(), f, ensure_ascii=False, indent=2)
        f.write('\n')


if __name__ == '__main__':
    write(sys.argv[1] if len(sys.argv) > 1 else ROOT)
    print('content/simulasi-n4.json ditulis')
