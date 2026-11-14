# Naskah obrolan kucing Kobe, unit pertama tiap tahap (ritme PRD Tegami 5.3: k4-u1, u3, ..., u15).
# Aturannya sama dengan mnn1/chats.py: satu tempat, satu peran lawan bicara, giliran saling menyambung, dan
# setiap kalimat diambil persis dari pelajaran sampai unit itu (said()), jadi rekamannya sudah ada.
# Belum dipasang ke build.py (langkah B14); periksa dengan python3 tools/content-generator/tegami/check_cerita.py.
from core import *

chat('k4-u1', 'rumah',
     'Hari pertama di apartemen barumu dekat pelabuhan Kobe. {nama} datang membantu pindahan.',
     'Your first day in your new apartment near Kobe port. {nama} came to help you move in.', [
         turn('新しい町にもうなれましたか。', 'まだなれませんが、たのしいです。',
              ['いよいよけいやくです。', 'やちんはいくらですか。'],
              'Kamu belum terbiasa, tapi senang.', "You're not used to it yet, but you're having fun.", typed=True),
         turn('ひとりぐらしはらくですか。', 'えきが近いので、毎日らくです。',
              ['ここにじゅうしょを書いてください。', 'しごとでこうべに行くことになりました。'],
              'Stasiunnya dekat, jadi hidupmu terasa ringan.', 'The station is close, so life feels easy.'),
         turn('かぐがないので、ふべんです。', 'かぐは来週買うことにしました。',
              ['えきから遠いので、少しふべんです。', 'こちらこそ、よろしくおねがいします。'],
              'Kamu sudah memutuskan membeli perabot minggu depan.', "You've decided to buy furniture next week.",
              typed=True),
         turn('きんじょにスーパーがあるので、べんりです。', 'きんじょの人にあいさつに行くことにしました。',
              ['毎朝、六時におきることにしています。', 'やちんが安いアパートをさがすことにしました。'],
              'Kamu memutuskan memberi salam ke tetangga hari ini.', "You've decided to go greet the neighbors today."),
         turn('何かあったら、言ってくださいね。', 'ありがとうございます。たすかります。',
              ['まず、くやくしょに行きます。', 'つまらないものですが、どうぞ。'],
              'Kamu berterima kasih atas bantuannya.', 'You thank them for the help.', typed=True),
     ])

chat('k4-u3', 'rumah',
     'Besok kamu pergi seharian. {nama}, tetangga di lantai atas, mampir ke kamarmu.',
     "Tomorrow you'll be out all day. {nama}, your upstairs neighbor, drops by your room.", [
         turn('どうしたんですか。', 'るすのとき、にもつをあずかってもらいたいんですが。',
              ['夜、テレビの音がうるさいです。', 'ちゅうしゃじょうはどこですか。'],
              'Besok ada paket datang, padahal kamu tidak di rumah.',
              "A package is coming tomorrow, but you won't be home."),
         turn('たくはいびんは何時に来ますか。', '三時です。', ['あしたはるすです。', 'はい、つたえます。'],
              'Paketnya datang jam tiga.', 'The package comes at three.', typed=True),
         turn('いいですよ。あずかります。', 'わざわざありがとうございます。',
              ['うるさくしないでください。', 'じてんしゃをかしてもらいたいんですが。'],
              'Dia mau menyimpankan paketmu.', "They're happy to hold your package."),
         turn('何かあったら、言ってくださいね。', '雨がふったら、せんたくものを中に入れてほしいです。',
              ['夜はベランダで話さないでほしいです。', 'ここにじてんしゃをおかないでほしいです。'],
              'Cucianmu masih di beranda, dan langit mendung.', 'Your laundry is still on the balcony, and it looks cloudy.',
              typed=True, also=['せんたくものを中に入れてください。']),
     ])

chat('k4-u5', 'rumah',
     '{nama} menginap di apartemenmu. Pagi ini kamu bangun kedinginan.',
     '{nama} stayed over at your apartment. This morning you woke up cold.', [
         turn('こうべの夜はひえますね。', 'ゆうべはエアコンをつけっぱなしでねました。',
              ['新しいまくらを買いました。', 'ふとんでねるのが好きです。'],
              'Semalam AC-nya menyala terus.', 'The AC was on all night.'),
         turn('どうしたんですか。', 'ねぶそくで、あたまがいたいです。',
              ['ゆうべはぐっすりねました。', 'あたたかいおちゃが飲みたいです。'],
              'Kamu kurang tidur dan kepalamu sakit.', "You didn't sleep enough and your head hurts.", typed=True),
         turn('あたたかいうちに食べてください。', 'ありがとうございます。いただきます。',
              ['エアコンがつけっぱなしです。', 'ゆかがつめたいです。'],
              'Dia sudah membuat sarapan, masih hangat.', 'They made breakfast, still warm.', typed=True),
         turn('晴れているうちに、ふとんをベランダに出しましょう。', 'いいですね。そうしましょう。',
              ['まどがあけっぱなしでした。', '夜中に三回もおきました。'],
              'Kamu setuju.', 'You agree.'),
     ])

chat('k4-u7', 'taman',
     'Akhir pekan. Kamu dan {nama} berdiri di kaki Gunung Rokko.',
     "It's the weekend. You and {nama} stand at the foot of Mount Rokko.", [
         turn('ハイキングに行きませんか。', 'ええ、いいですね。',
              ['ちょうじょうはさむいでしょう。', '二つのねだんをくらべました。'],
              'Kamu mau ikut.', 'You want to go.', typed=True),
         turn('きついさかですね。', 'いきができないぐらい、さかがきついです。',
              ['山の上は、くうきがおいしいです。', 'ロープウェーはバスよりはやいです。'],
              'Kamu terengah-engah.', "You're out of breath.", typed=True, also=['さかがきつくて、つかれました。']),
         turn('ちょうじょうまで、もう少しです。', 'もっとゆっくりあるいてください。',
              ['もっと上までのぼりたいです。', 'バスはでんしゃほどはやくありません。'],
              'Kakimu sudah lelah. Kamu minta jalan lebih pelan.', 'Your legs are tired. You ask to walk slower.'),
         turn('おつかれさまです。ちょうじょうにつきましたよ。', 'ろっこうさんからの景色は、ほんとうにきれいですね。',
              ['ハイキングは三時間ぐらいかかります。', 'まどをあけて、くうきを入れましょう。'],
              'Pemandangan dari puncak indah sekali.', 'The view from the top is beautiful.'),
         turn('こうべと広島をくらべると、どちらが好きですか。', 'こうべの夜景ほどきれいな景色はありません。',
              ['山の上は、下よりずっとさむいです。', 'やすければやすいほど、いいです。'],
              'Menurutmu pemandangan malam Kobe tidak ada tandingannya.', "You think nothing beats Kobe's night view."),
     ])
