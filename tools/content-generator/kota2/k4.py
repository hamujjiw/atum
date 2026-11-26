# Kota 3 (Okayama), Tahap 4: Unit 7 (〜ば, 〜なければ, 〜なら, 〜ばいいですか) dan Unit 8 (〜ように,
# 〜ようになりました, 〜ために).
from core import *
from t1 import KA
from t2 import MASHOU
from t5 import TE_IMASU, TE_KUDASAI
from t6 import TAKOTO
from k1 import NDESUGA
from k3 import TAHOU
from t8 import GANBATTE, GANBARIMASU

stage(12, 'Kalau dan Supaya', 'If and So That',
      'Syarat, tujuan, dan usaha.',
      'Conditions, goals, and effort.', 'si-tekun')

gloss('なら', 'なら', 'kalau (soal) ~', 'if it is ~, as for ~')
gloss('ように', 'ように', 'supaya, sampai (bisa)', 'so that, (come) to')
gloss('ために', 'ために', 'untuk, demi', 'for, in order to')
gloss('先に', 'さきに', 'duluan', 'ahead, first')
gloss('すぐ', 'すぐ', 'segera, dekat sekali', 'right away, very close')

# =====================================================================================================
unit('k2-u7', 12, 'Kalau Begitu', 'In That Case',
     'Menyebut syarat, bertanya cara, dan menanggapi topik dengan "kalau"',
     'State conditions, ask how to do things, and respond to a topic with "if"', [
         ('Kalau ada waktu', 'If I have time', 'pola'),
         ('Sebaiknya bagaimana?', 'What should I do?', 'pola'),
         ('Kalau soal oleh-oleh', 'If it is souvenirs', 'pola'),
         ('Ke Korakuen', 'To Korakuen', 'cerita'),
     ])

BA = pattern('ba', 'V(ば)、〜', 'kalau V, ~', 'if V, ~', 'じかんがあれば、いきます')
NAKEREBA_COND = pattern('nakereba-joken', 'V(なければ)、〜', 'kalau tidak V, ~', "if you don't V, ~",
                        'いそがなければ、おくれます')
BAII = pattern('ba-ii', 'V(ば)いいですか', 'sebaiknya V bagaimana?', 'what should I V?', 'どうすればいいですか')
NARA = pattern('nara', 'Nなら、〜', 'kalau (soal) N, ~', 'if it is N, ~', 'おみやげなら、きびだんごがいいです')
spare('なら', NARA)

for _v in ('vocab:oshimasu', 'vocab:ikimasu', 'vocab:furimasu', 'vocab:arimasu', 'vocab:shimasu', 'vocab:kaimasu',
           'vocab:norimasu', 'vocab:renrakushimasu', 'vocab:iremasu'):
    conj(_v, 'ba')
for _a in ('vocab:yasui', 'vocab:ii', 'vocab:takai'):
    adj_more(_a, 'kereba')

# ---------- Pelajaran 1: kalau ada waktu ----------
oshiro = word('oshiro', 'おしろ', meaning='kastil', english='castle', emoji='🏯')
isogu = verb('isogimasu', 'いそぐ', 'いそぐ', 'u', 'bergegas', 'hurry', '🏃')

renraku = word('renraku', 'れんらく', meaning='kabar, kontak', english='word, contact', emoji='📱')
conj('vocab:isogimasu', 'vol')
BOTAN_BA = S('このボタンをおせば、ドアがあきます。', 'Kalau tombol ini ditekan, pintunya terbuka.',
             'If you press this button, the door opens.', [BA])
MASSUGU_BA = S('まっすぐ行けば、おしろがあります。', 'Kalau jalan lurus, ada kastil.',
               "If you go straight, you'll find the castle.", [BA])
AME_BA = S('雨がふれば、うちにいます。', 'Kalau hujan, saya di rumah saja.', "If it rains, I'll stay home.", [BA])
JIKAN_BA = S('時間があれば、くらしきへ行きたいです。', 'Kalau ada waktu, saya ingin ke Kurashiki.',
             "If I have time, I'd like to go to Kurashiki.", [BA])
YASUKEREBA = S('安ければ、買います。', 'Kalau murah, saya beli.', "If it's cheap, I'll buy it.", [BA])
TENKI_YOKEREBA = S('天気がよければ、おしろへ行きましょう。', 'Kalau cuacanya bagus, ayo ke kastil.',
                   "If the weather's nice, let's go to the castle.", [BA, MASHOU])
TAKAKEREBA = S('高ければ、買いません。', 'Kalau mahal, saya tidak beli.', "If it's expensive, I won't buy it.",
               [BA])
ISOGANAI = S('いそがなければ、でんしゃにおくれますよ。', 'Kalau tidak bergegas, nanti ketinggalan kereta, lho.',
             "If you don't hurry, you'll miss the train.", [NAKEREBA_COND])
DENWA_NAKEREBA = S('れんらくがなければ、先に行きます。', 'Kalau tidak ada kabar, saya duluan.',
                   "If I don't hear from you, I'll go ahead.", [NAKEREBA_COND])
ISOGOU = S('いそごう。', 'Ayo cepat.', "Let's hurry.")

CARD_BA = card('V(ば)、〜',
               'Bentuk ば artinya kalau, untuk syarat umum: おせば (kalau ditekan), あれば (kalau ada), すれば (kalau melakukan). Kata sifat -i: 安い → 安ければ, いい → よければ. Bentuk ない → なければ (kalau tidak).',
               'The ば form means if, for general conditions: おせば (if you press), あれば (if there is), すれば (if you do). i-adjectives: 安い → 安ければ, いい → よければ. ない → なければ (if not).',
               [BOTAN_BA, JIKAN_BA])

lesson(
    lambda: sesi(new=[oshiro], card=CARD_BA,
                 sents=[BOTAN_BA, MASSUGU_BA, JIKAN_BA, AME_BA, YASUKEREBA]),
    lambda: sesi(new=[isogu, renraku],
                 sents=[ISOGANAI, DENWA_NAKEREBA, TENKI_YOKEREBA, TAKAKEREBA, BOTAN_BA, ISOGOU]),
    lambda: sesi(sents=[TENKI_YOKEREBA, YASUKEREBA, TAKAKEREBA, MASSUGU_BA, ISOGANAI, AME_BA, DENWA_NAKEREBA]),
)


@exam_extra
def _s_isogu(s):
    scene(s, 'Keretanya berangkat lima menit lagi, tapi temanmu masih santai.',
          'The train leaves in five minutes, but your friend is still taking it easy.', ISOGANAI,
          [AME_BA, JIKAN_BA])


@exam_extra
def _s_botan(s):
    scene(s, 'Turis bingung di depan pintu otomatis. Kamu menunjukkan tombolnya.',
          "A tourist is confused at an automatic door. You point out the button.", BOTAN_BA,
          [MASSUGU_BA, TAKAKEREBA])


# ---------- Pelajaran 2: sebaiknya bagaimana? ----------
uketsuke = word('uketsuke', 'うけつけ', meaning='resepsionis, meja depan', english='reception', emoji='🛎️')
DOU_SUREBA = S('どうすればいいですか。', 'Sebaiknya saya harus bagaimana?', 'What would be best to do?', [BAII])
DOKO_KAEBA = S('きっぷはどこで買えばいいですか。', 'Tiketnya sebaiknya dibeli di mana?', 'Where should I buy a ticket?',
               [BAII])
DONO_BASU = S('どのバスに乗ればいいですか。', 'Sebaiknya naik bus yang mana?', 'Which bus should I take?', [BAII])
EKI_DE_KAEBA = S('駅で買えばいいですよ。', 'Beli di stasiun saja.', 'You can buy one at the station.', [BAII])
ANO_BASU = S('あのバスに乗ればいいです。', 'Naik bus itu saja.', 'Just take that bus.', [BAII])
RENRAKU_SUREBA = S('だれにれんらくすればいいですか。', 'Sebaiknya saya menghubungi siapa?', 'Who should I contact?',
                   [BAII])
UKETSUKE = S('うけつけの人にれんらくしてください。', 'Tolong hubungi petugas resepsionis.',
             'Please contact the person at reception.', [TE_KUDASAI])

CARD_BAII = card('V(ば)いいですか',
                 'Untuk minta saran atau cara, pakai bentuk ば + いいですか: どうすればいいですか (sebaiknya bagaimana?). Jawabnya bisa dengan bentuk ば + いいです: 駅で買えばいいです.',
                 'To ask for advice or directions, use the ば form + いいですか: どうすればいいですか (what should I do?). Answer with the ば form + いいです: 駅で買えばいいです.',
                 [DOU_SUREBA, EKI_DE_KAEBA])

lesson(
    lambda: sesi(card=CARD_BAII,
                 sents=[DOU_SUREBA, DOKO_KAEBA, EKI_DE_KAEBA, DONO_BASU, ANO_BASU]),
    lambda: sesi(new=[uketsuke],
                 sents=[RENRAKU_SUREBA, UKETSUKE, DOU_SUREBA, DONO_BASU, ANO_BASU, DOKO_KAEBA]),
    lambda: sesi(sents=[EKI_DE_KAEBA, RENRAKU_SUREBA, UKETSUKE, ISOGANAI, JIKAN_BA, BOTAN_BA, DOU_SUREBA]),
)


@exam_extra
def _r_kippu(s):
    reply(s, 'Turis bertanya di mana beli tiket. Di stasiun bisa:', 'A tourist asks where to buy a ticket. The station sells them:',
          DOKO_KAEBA, EKI_DE_KAEBA, [ANO_BASU, TAKAKEREBA])


@exam_extra
def _r_basu(s):
    reply(s, 'Temanmu bingung naik bus yang mana. Kamu menunjuk bus di sana:',
          "Your friend isn't sure which bus to take. You point to the one over there:", DONO_BASU, ANO_BASU,
          [EKI_DE_KAEBA, AME_BA])


# ---------- Pelajaran 3: kalau soal oleh-oleh ----------
OKAYAMA_NARA = S('岡山なら、ももがおいしいですよ。', 'Kalau Okayama, persiknya enak, lho.',
                 'If you mean Okayama, the peaches are great.', [NARA])
OMIYAGE_NARA = S('おみやげなら、きびだんごがいいですよ。', 'Kalau soal oleh-oleh, kibidango bagus.',
                 'For souvenirs, kibidango is a good choice.', [NARA])
SHIMA_NARA = S('島へ行くなら、ふねがべんりです。', 'Kalau mau ke pulau, kapal itu praktis.',
               "If you're going to the island, the ferry is handy.", [NARA])
AME_NARA = S('雨なら、えいがを見ましょう。', 'Kalau hujan, ayo nonton film.', "If it's raining, let's watch a movie.",
             [NARA, MASHOU])
KABUKI_NARA = S('かぶきなら、見たことがあります。', 'Kalau kabuki, saya pernah menonton.',
                "Kabuki? I've seen that before.", [NARA, TAKOTO])
JIKAN_NAI_NARA = S('時間がないなら、タクシーで行ったほうがいいです。', 'Kalau tidak ada waktu, sebaiknya naik taksi.',
                   "If you're short on time, you'd better take a taxi.", [NARA, TAHOU])
OMIYAGE_Q = S('おみやげは何がいいですか。', 'Oleh-oleh apa yang bagus?', 'What makes a good souvenir?')

CARD_NARA = card('Nなら、〜',
                 'なら dipakai untuk menanggapi topik yang baru disebut lawan bicara: おみやげなら、きびだんごがいいです (kalau soal oleh-oleh, ...). Bisa juga setelah kata kerja: 島へ行くなら (kalau mau ke pulau).',
                 'なら picks up a topic the other person just raised: おみやげなら、きびだんごがいいです (if it is souvenirs, ...). It also follows verbs: 島へ行くなら (if you are going to the island).',
                 [OMIYAGE_NARA, SHIMA_NARA])

# ---------- Paket kata bergambar ----------
koinrokkaa_w = word('koinrokkaa', 'コインロッカー', 'コインロッカー', 'loker koin', 'coin locker', '🔐')
chikatetsu_w = word('chikatetsu', 'ちかてつ', 'ちかてつ', 'kereta bawah tanah', 'subway', '🚇')
KOINROKKAA = S('にもつはコインロッカーに入れればいいですか。', 'Barang saya sebaiknya dimasukkan ke loker koin?', 'Should I put my bag in a coin locker?', [BAII])
CHIKATETSU = S('ちかてつなら、はやいですよ。', 'Kalau naik kereta bawah tanah, cepat kok.', "If you take the subway, it's fast.", [NARA])

lesson(
    lambda: sesi(new=[koinrokkaa_w, chikatetsu_w], card=CARD_NARA,
                 sents=[OKAYAMA_NARA, OMIYAGE_NARA, OMIYAGE_Q, SHIMA_NARA, AME_NARA, KOINROKKAA, CHIKATETSU]),
    lambda: sesi(sents=[KABUKI_NARA, JIKAN_NAI_NARA, OMIYAGE_NARA, SHIMA_NARA, YASUKEREBA, OMIYAGE_Q]),
    lambda: sesi(sents=[AME_NARA, OKAYAMA_NARA, KABUKI_NARA, JIKAN_NAI_NARA, DOU_SUREBA, TENKI_YOKEREBA,
                        EKI_DE_KAEBA]),
)


@exam_extra
def _r_omiyage(s):
    reply(s, 'Temanmu bingung beli oleh-oleh apa. Kamu menyarankan kibidango:',
          "Your friend can't decide on a souvenir. You suggest kibidango:", OMIYAGE_Q, OMIYAGE_NARA,
          [AME_NARA, ANO_BASU])


# ---------- Pelajaran 4: ke Korakuen ----------
name('こうらくえん', 'こうらくえん', 'Kourakuen', 'Korakuen (taman di Okayama)', 'Korakuen (garden in Okayama)')
KOURAKUEN_IKITAI = S('すみません、こうらくえんへ行きたいんですが。', 'Permisi, saya mau ke Korakuen.',
                     "Excuse me, I'd like to get to Korakuen.", [NDESUGA])
DOUYATTE_IKEBA = S('どうやって行けばいいですか。', 'Sebaiknya ke sana bagaimana?', 'How should I get there?', [BAII])
BASU_SUGU = S('あのバスに乗れば、すぐですよ。', 'Kalau naik bus itu, dekat sekali.', "If you take that bus, it's no time at all.",
              [BA])
ARUKU_NARA = S('あるいて行くなら、この道をまっすぐ行ってください。', 'Kalau jalan kaki, ikuti jalan ini lurus terus.',
               "If you're walking, go straight down this road.", [NARA, TE_KUDASAI])
TASUKARU = S('ありがとうございます。たすかります。', 'Terima kasih. Sangat membantu.', 'Thank you. That really helps.')


def _r_kourakuen(s):
    reply(s, 'Kamu bertanya jalan ke Korakuen. Lalu kamu bertanya caranya ke sana:',
          'You ask the way to Korakuen. Then you ask how to get there:', KOURAKUEN_IKITAI, DOUYATTE_IKEBA,
          [OMIYAGE_Q, AME_NARA])


def _r_douyatte(s):
    reply(s, 'Turis bertanya cara ke Korakuen. Bus di sana langsung ke sana:',
          'A tourist asks how to get to Korakuen. The bus over there goes straight there:', DOUYATTE_IKEBA,
          BASU_SUGU, [KABUKI_NARA, ISOGANAI])


def _s_aruku(s):
    scene(s, 'Turis itu mau jalan kaki. Kamu menjelaskan jalannya lurus saja.',
          'The tourist wants to walk. You explain they just go straight.', ARUKU_NARA, [SHIMA_NARA, MASSUGU_BA])


lesson(
    lambda: sesi(sents=[KOURAKUEN_IKITAI, DOUYATTE_IKEBA, BASU_SUGU, ARUKU_NARA, TASUKARU, MASSUGU_BA],
                 extra=[_r_kourakuen, _r_douyatte, _s_aruku]),
    lambda: sesi(sents=[DOKO_KAEBA, EKI_DE_KAEBA, DONO_BASU, ANO_BASU, ISOGANAI, ISOGOU, KOINROKKAA, CHIKATETSU],
                 extra=[_r_kippu, _r_basu, _s_isogu]),
    lambda: sesi(sents=[OMIYAGE_Q, OMIYAGE_NARA, OKAYAMA_NARA, TENKI_YOKEREBA, JIKAN_BA, BOTAN_BA, KOINROKKAA, CHIKATETSU],
                 extra=[_r_omiyage, _s_botan]),
)
kanji_form('isogimasu', '急ぎます')
kanji_form('oshiro', 'お城')
kanji('急', 'terburu-buru', 'hurry', 'キュウ', 'いそ(ぐ)')
kanji('城', 'kastel', 'castle', 'ジョウ', 'しろ')
end_unit()

# =====================================================================================================
unit('k2-u8', 12, 'Supaya', 'So That',
     'Menyebut tujuan, usaha, dan perubahan kemampuan',
     'Talk about goals, effort, and what you can now do', [
         ('Supaya tidak lupa', "So I don't forget", 'pola'),
         ('Sekarang sudah bisa', 'Now I can', 'pola'),
         ('Demi perjalanan', 'For the trip', 'pola'),
         ('Kenapa belajar bahasa Jepang?', 'Why learn Japanese?', 'cerita'),
     ])

YOUNI = pattern('youni', 'V(kamus/nai)ように、〜', 'supaya V, ~', 'so that V, ~', 'わすれないように、メモします')
YOUNI_NARU = pattern('youni-narimashita', 'V(bisa)ようになりました', 'sekarang sudah bisa V', 'have come to be able to V',
                     'かんじがよめるようになりました')
TAMENI = pattern('tameni', 'V(kamus)ために・Nのために', 'untuk V, demi N', 'in order to V, for N',
                 'りょこうのために、おかねをためています')
spare('ように', YOUNI)
spare('ために', TAMENI)

for _v in ('vocab:hanashimasu', 'vocab:yomimasu', 'vocab:kakimasu', 'vocab:oyogimasu', 'vocab:tsukaimasu',
           'vocab:mimasu'):
    if 'potdict' not in VERBS[_v]:
        potential(_v)
kanji_form('tsukaimasu', '使います')

# ---------- Pelajaran 1: supaya tidak lupa ----------
memo = word('memo', 'メモ', meaning='catatan', english='note', emoji='📝')
mieru = verb('miemasu', '見える', 'みえる', 'ru', 'terlihat', 'be visible', '👀')
renshuu = verb('renshuushimasu', 'れんしゅうする', 'れんしゅうする', 'suru', 'berlatih', 'practice', '🏋️')

WASURENAI_YOUNI = S('わすれないように、メモします。', 'Supaya tidak lupa, saya catat.', "I'll write it down so I don't forget.",
                    [YOUNI])
OKURENAI_YOUNI = S('おくれないように、早くねます。', 'Supaya tidak terlambat, saya tidur lebih awal.',
                   "I'll go to bed early so I'm not late.", [YOUNI])
HANASERU_YOUNI = S('日本語が話せるように、毎日れんしゅうしています。', 'Supaya bisa bicara bahasa Jepang, saya berlatih setiap hari.',
                   'I practice every day so I can speak Japanese.', [YOUNI, TE_IMASU])
NAKUSANAI_YOUNI = S('なくさないように、かぎをかばんに入れます。', 'Supaya tidak hilang, kuncinya saya masukkan ke tas.',
                    "I put the key in my bag so I don't lose it.", [YOUNI])
MIERU = S('よく見えるように、前にすわりましょう。', 'Supaya kelihatan jelas, ayo duduk di depan.',
          "Let's sit at the front so we can see well.", [YOUNI, MASHOU])

CARD_YOUNI = card('V(kamus/nai)ように、〜',
                  'ように artinya supaya. Biasanya dipasang di kata kerja yang tidak bisa dikendalikan langsung: bentuk bisa (話せるように), bentuk ない (わすれないように), atau kata kerja seperti 見える.',
                  'ように means so that. It usually follows verbs you cannot directly control: the potential (話せるように), the ない form (わすれないように), or verbs like 見える.',
                  [WASURENAI_YOUNI, HANASERU_YOUNI])

lesson(
    lambda: sesi(new=[memo, mieru], card=CARD_YOUNI,
                 sents=[WASURENAI_YOUNI, OKURENAI_YOUNI, NAKUSANAI_YOUNI, MIERU]),
    lambda: sesi(new=[renshuu],
                 sents=[HANASERU_YOUNI, WASURENAI_YOUNI, MIERU, OKURENAI_YOUNI, NAKUSANAI_YOUNI]),
    lambda: sesi(sents=[NAKUSANAI_YOUNI, HANASERU_YOUNI, OKURENAI_YOUNI, WASURENAI_YOUNI, MIERU]),
)


@exam_extra
def _s_memo(s):
    scene(s, 'Temanmu memberi tahu nomor kamar penginapan. Kamu mencatatnya.',
          'Your friend tells you the room number at the inn. You write it down.', WASURENAI_YOUNI,
          [NAKUSANAI_YOUNI, OKURENAI_YOUNI])


# ---------- Pelajaran 2: sekarang sudah bisa ----------
KANJI_YOMERU = S('かんじが読めるようになりました。', 'Sekarang saya sudah bisa membaca kanji.',
                 'I can read kanji now.', [YOUNI_NARU])
SUKOSHI_HANASERU = S('日本語が少し話せるようになりました。', 'Sekarang saya sudah bisa sedikit bicara bahasa Jepang.',
                     'I can speak a little Japanese now.', [YOUNI_NARU])
OYOGERU = S('およげるようになりました。', 'Sekarang saya sudah bisa berenang.', 'I can swim now.', [YOUNI_NARU])
KAKERU = S('ひらがなが書けるようになりました。', 'Sekarang saya sudah bisa menulis hiragana.',
           'I can write hiragana now.', [YOUNI_NARU])
TSUKAERU = S('パソコンが使えるようになりました。', 'Sekarang saya sudah bisa memakai komputer.',
             'I can use a computer now.', [YOUNI_NARU])
ITSU_KARA = S('いつから読めるようになったんですか。', 'Sejak kapan kamu bisa membaca?', 'Since when have you been able to read it?',
              [YOUNI_NARU])
SUGOI_NE = S('すごいですね。', 'Hebat, ya.', "That's amazing.")

CARD_YOUNI_NARU = card('V(bisa)ようになりました',
                       'ようになりました menunjukkan perubahan: dulu tidak bisa, sekarang bisa. Pasang di bentuk bisa: 読める → 読めるようになりました (sekarang sudah bisa membaca).',
                       'ようになりました shows a change: you could not before, but now you can. Attach it to the potential: 読める → 読めるようになりました (I can read now).',
                       [KANJI_YOMERU, OYOGERU])

lesson(
    lambda: sesi(card=CARD_YOUNI_NARU,
                 sents=[KANJI_YOMERU, SUKOSHI_HANASERU, OYOGERU, SUGOI_NE, KAKERU]),
    lambda: sesi(sents=[TSUKAERU, ITSU_KARA, KANJI_YOMERU, KAKERU, SUGOI_NE, HANASERU_YOUNI]),
    lambda: sesi(sents=[SUKOSHI_HANASERU, OYOGERU, TSUKAERU, ITSU_KARA, WASURENAI_YOUNI, MIERU, KAKERU]),
)


@exam_extra
def _r_sugoi(s):
    reply(s, 'Temanmu bercerita sekarang sudah bisa membaca kanji. Kamu memujinya:',
          'Your friend says they can read kanji now. You praise them:', KANJI_YOMERU, SUGOI_NE,
          [OKURENAI_YOUNI, ITSU_KARA])


# ---------- Pelajaran 3: demi perjalanan ----------
tameru = verb('tamemasu', 'ためる', 'ためる', 'ru', 'menabung, mengumpulkan', 'save up', '🐷')
kenkou = word('kenkou', 'けんこう', meaning='kesehatan', english='health', emoji='💪')

RYOKOU_TAMENI = S('りょこうのために、お金をためています。', 'Saya menabung untuk jalan-jalan.',
                  "I'm saving money for a trip.", [TAMENI, TE_IMASU])
RYUUGAKU_TAMENI = S('日本でりゅうがくするために、日本語をべんきょうしています。',
                    'Saya belajar bahasa Jepang untuk kuliah di Jepang.', "I'm studying Japanese to study in Japan.",
                    [TAMENI, TE_IMASU])
KENKOU_TAMENI = S('けんこうのために、毎朝あるいています。', 'Demi kesehatan, saya jalan kaki setiap pagi.',
                  'I walk every morning for my health.', [TAMENI, TE_IMASU])
KAU_TAMENI = S('カメラを買うために、アルバイトをしています。', 'Saya kerja paruh waktu untuk membeli kamera.',
               "I'm working part-time to buy a camera.", [TAMENI, TE_IMASU])
NANNO_TAME = S('何のために、日本語をべんきょうしているんですか。', 'Kamu belajar bahasa Jepang untuk apa?',
               'What are you studying Japanese for?', [TAMENI])
HATARAKU_TAME = S('日本ではたらくためです。', 'Untuk bekerja di Jepang.', 'So I can work in Japan.', [TAMENI])

CARD_TAMENI = card('V(kamus)ために・Nのために',
                   'ために menyebut tujuan yang sengaja diusahakan: 買うために (untuk membeli), りょこうのために (demi perjalanan). Bedanya dengan ように: ために dipakai setelah kata kerja yang dikendalikan sendiri.',
                   'ために states a goal you are working towards: 買うために (in order to buy), りょこうのために (for a trip). Unlike ように, ために follows verbs you control yourself.',
                   [RYOKOU_TAMENI, KAU_TAMENI])

# ---------- Paket kata bergambar ----------
chokinbako_w = word('chokinbako', 'ちょきんばこ', 'ちょきんばこ', 'celengan', 'piggy bank', '🐷')
jisho_w = word('jisho', 'じしょ', 'じしょ', 'kamus', 'dictionary', '📘')
CHOKINBAKO = S('りょこうのために、ちょきんばこにお金を入れます。', 'Demi perjalanan, saya menabung di celengan.', 'I put money in my piggy bank for the trip.', [TAMENI])
JISHO = S('じしょがつかえるようになりました。', 'Sekarang saya sudah bisa memakai kamus.', 'I can use a dictionary now.', [YOUNI_NARU])

lesson(
    lambda: sesi(new=[tameru, kenkou], card=CARD_TAMENI,
                 sents=[RYOKOU_TAMENI, KENKOU_TAMENI, KAU_TAMENI, NANNO_TAME, HATARAKU_TAME]),
    lambda: sesi(new=[chokinbako_w, jisho_w], sents=[RYUUGAKU_TAMENI, NANNO_TAME, HATARAKU_TAME, RYOKOU_TAMENI, KENKOU_TAMENI, HANASERU_YOUNI, CHOKINBAKO, JISHO]),
    lambda: sesi(sents=[KAU_TAMENI, RYUUGAKU_TAMENI, KENKOU_TAMENI, OKURENAI_YOUNI, KANJI_YOMERU, NANNO_TAME,
                        SUKOSHI_HANASERU]),
)


@exam_extra
def _r_nanno(s):
    reply(s, 'Gurumu bertanya kenapa kamu belajar bahasa Jepang. Kamu ingin bekerja di Jepang:',
          'Your teacher asks why you study Japanese. You want to work in Japan:', NANNO_TAME, HATARAKU_TAME,
          [KENKOU_TAMENI, OYOGERU])


# ---------- Pelajaran 4: kenapa belajar bahasa Jepang? ----------


def _r_ganbatte(s):
    reply(s, 'Gurumu menyemangatimu. Kamu menjawab:', 'Your teacher cheers you on. You answer:', GANBATTE,
          GANBARIMASU, [SUGOI_NE, WASURENAI_YOUNI])


def _r_itsu(s):
    reply(s, 'Gurumu bertanya sejak kapan kamu bisa membaca kanji. Kamu bilang sekarang sudah bisa:',
          'Your teacher asks about kanji. You say you can read them now:', ITSU_KARA, KANJI_YOMERU,
          [KAU_TAMENI, MIERU])


def _s_mieru(s):
    scene(s, 'Di kelas papan tulisnya jauh. Kamu mengajak temanmu duduk di depan.',
          "In class the board is far away. You suggest sitting at the front.", MIERU, [OKURENAI_YOUNI, NANNO_TAME])


lesson(
    lambda: sesi(sents=[NANNO_TAME, HATARAKU_TAME, RYUUGAKU_TAMENI, GANBATTE, GANBARIMASU, HANASERU_YOUNI],
                 extra=[_r_nanno, _r_ganbatte, _s_mieru]),
    lambda: sesi(sents=[KANJI_YOMERU, ITSU_KARA, SUGOI_NE, KAKERU, TSUKAERU, OYOGERU, CHOKINBAKO, JISHO],
                 extra=[_r_itsu, _r_sugoi]),
    lambda: sesi(sents=[RYOKOU_TAMENI, KAU_TAMENI, KENKOU_TAMENI, WASURENAI_YOUNI, NAKUSANAI_YOUNI, GANBATTE, CHOKINBAKO, JISHO],
                 extra=[_s_memo, _r_ganbatte]),
)
kanji('使', 'memakai', 'use', 'シ', 'つか(う)')
kanji_form('renshuushimasu', '練習します')
kanji('練', 'melatih', 'train, practice', 'レン', 'ね(る)')
kanji('習', 'belajar', 'study', 'シュウ', 'なら(う)')
end_unit()

stage_exam(12)
