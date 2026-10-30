# Naskah obrolan kucing Kota 2, satu per unit. Aturannya sama dengan mnn1/chats.py.
from core import *

chat('k2-u1', 'stasiun',
     'Kamu baru tiba di Hiroshima dan bingung mencari trem. {nama} petugas di halte.',
     "You just arrived in Hiroshima and can't find the tram. {nama} works at the stop.", [
         turn('どうしたんですか。', '道にまよったんです。', ['ちょっとつかれたんです。', 'おなかがすいたんです。'],
              'Kamu tersesat.', "You're lost."),
         turn('どこへ行くんですか。', '島へ行くんです。', ['十時に出るんです。', 'ろめんでんしゃは安いんです。'],
              'Kamu mau ke pulau.', 'You want to go to the island.', typed=True),
         turn('広島ははじめてなんですか。', 'はい、はじめてなんです。', ['アニメがすきなんです。', 'ええ、近いですよ。'],
              'Ini pertama kalinya kamu ke Hiroshima.', "It's your first time in Hiroshima.", typed=True,
              also=['はい、そうなんです。']),
         turn('ふねで島へ行くんです。', 'ろめんでんしゃに乗りたいんですが、のりばはどこですか。',
              ['ケータイをなくしたんです。', 'つぎの駅で降ります。'],
              'Kamu perlu naik trem dulu ke dermaga.', 'You need to take the tram to the pier first.'),
         turn('のりばはこちらです。', 'ありがとうございます。たすかります。', ['道にまよったんですか。', 'ちずがほしいんですが…。'],
              typed=True),
     ], them='petugas')

chat('k2-u2', 'restoran',
     'Kamu dan {nama} mampir ke kedai okonomiyaki dekat stasiun.',
     'You and {nama} stop by an okonomiyaki shop near the station.', [
         turn('よかったら、いっしょに食べませんか。', 'ええ、いいですね。', ['すみません、あしたは来られません。', 'もう食べられません。'],
              'Kamu lapar dan mau ikut.', "You're hungry and want to join."),
         turn('すしが食べられますか。', 'はい、食べられます。', ['からいものは食べられません。', 'いいえ、つくれません。'],
              'Kamu suka sushi.', 'You like sushi.', typed=True),
         turn('おこのみやきがつくれますか。', 'いいえ、つくれません。', ['はい、食べられます。', 'ひらがなが書けます。'],
              'Kamu belum pernah membuatnya.', "You've never made one.", typed=True),
         turn('このおこのみやきはおいしいですね。', 'ええ、とてもおいしいです。', ['これはぶたにくですか。', 'どこで買えますか。'],
              'Kamu setuju, rasanya enak sekali.', 'You agree, it tastes great.'),
         turn('よかったら、どうぞ。', 'もう食べられません。', ['すしが食べられますか。', 'どこで買えますか。'],
              'Kamu sudah kenyang sekali.', "You're completely full.", typed=True),
     ])
