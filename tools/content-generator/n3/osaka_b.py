"""Osaka (N3) Paw sumber 9–16: rencana, kantor, komedi, cuaca, tetangga, kenangan, perbandingan, pamitan."""
from n4.common import form as F, n4_word as W
from n3.srcpaw import SrcPaw


def s9(kanji):
    s = SrcPaw(9, ('Rencana dan janji', 'Plans and promises'), [
        W('kaiyuukan', 'かいゆうかん', 'Kaiyukan (akuarium)', 'Kaiyukan (aquarium)', '海遊館'),
        W('usj', 'ユーエスジェー', 'USJ (taman hiburan)', 'USJ (theme park)', 'ユーエスジェイ', 'USJ'),
        W('chiketto', 'チケット', 'tiket (acara)', 'ticket (event)'),
        F('kamaimasen', 'かまいません', 'tidak apa-apa', 'it is fine', '構いません'),
        F('okuretemo', 'おくれても', 'meskipun terlambat', 'even if late', '遅れても'),
        F('tsukattemo', 'つかっても', 'meskipun memakai', 'even if you use', '使っても'),
        F('kaettemo', 'かえっても', 'meskipun pulang', 'even if you go home', '帰っても'),
        W('aseru-v', 'あせる', 'panik, buru-buru', 'to panic, to rush', '焦る'),
        W('enryo', 'えんりょ', 'sungkan', 'holding back', '遠慮'),
        W('wazawaza', 'わざわざ', 'repot-repot', 'all the way, specially'),
        W('tejun', 'てじゅん', 'prosedur, langkah-langkah', 'procedure, process', '手順'),
        W('dankai', 'だんかい', 'tahap, tingkatan', 'stage, phase', '段階'),
        W('kaishi', 'かいし', 'dimulai, permulaan', 'start, beginning', '開始'),
        W('kanou', 'かのう', 'mungkin, dapat dilakukan', 'possible', '可能'),
        W('yuukou', 'ゆうこう', 'berlaku, efektif', 'valid, effective', '有効'),
        W('youi-n3', 'ようい', 'mudah, gampang', 'easy, simple', '容易'),
        W('fuyou', 'ふよう', 'tidak diperlukan', 'unnecessary', '不要'),
        W('hissu', 'ひっす', 'wajib, harus ada', 'essential, required', '必須'),
        W('fuan', 'ふあん', 'rasa cemas, khawatir', 'anxiety, uneasiness', '不安'),
        W('anshin', 'あんしん', 'lega, tenang', 'relief', '安心'),
    ], kanji)
    s.pat('tsumori-datta', 'V(kamus)つもりだった',
          ('Pakai つもりでした untuk rencana yang ternyata tidak jadi.', 'Use つもりでした for a plan that did not happen.'),
          ('Pakai つもりでした sesudah kata kerja bentuk kamus untuk arti "rencananya"', 'Use つもりでした after a dictionary-form verb to mean "I meant to"'),
          ('Rencananya', 'I meant to'),
          ['kaiyuukan', 'usj', 'chiketto', 'tejun', 'dankai', 'kaishi'], [
              ('{sat}に{kaiyuukan}へ{go-v}つもりでした', 'Rencananya hari Sabtu saya mau ke Kaiyukan.', 'I was planning to go to Kaiyukan on Saturday.'),
              ('{usj}の{chiketto}を{buy-v}つもりでした', 'Rencananya saya mau beli tiket USJ.', 'I was going to buy USJ tickets.'),
              ('{hayaku}{wake-v}つもりでした', 'Rencananya saya mau bangun pagi.', 'I meant to get up early.'),
              ('{tonight}は{jisui-suru}つもりでした', 'Rencananya malam ini saya mau masak sendiri.', 'I was going to cook for myself tonight.'),
              ('{friend}と{kaiyuukan}へ{go-v}つもりでした', 'Rencananya saya mau ke Kaiyukan bersama teman.', 'I was planning to go to Kaiyukan with a friend.'),
          ])
    s.pat('temo-kamawanai', 'V(て)も構わない',
          ('Pakai 〜ても構いません untuk memberi izin dengan sopan.', 'Use 〜ても構いません to give permission politely.'),
          ('Pakai も構いません sesudah bentuk て untuk arti "juga tidak apa-apa"', 'Use も構いません after the て form to mean "it is fine if"'),
          ('Tidak apa-apa', 'It is fine'),
          ['kamaimasen', 'okuretemo', 'tsukattemo', 'kaettemo', 'kanou', 'yuukou', 'youi-n3'], [
              ('{gofun}{okuretemo}{kamaimasen}', 'Telat lima menit juga tidak apa-apa.', 'It is fine even if you are five minutes late.'),
              ('{card-n}を{tsukattemo}{kamaimasen}', 'Pakai kartu juga tidak apa-apa.', 'You may use a card.'),
              ('{hayaku}{kaettemo}{kamaimasen}', 'Pulang lebih awal juga tidak apa-apa.', 'You may go home early.'),
              ('{english-lang}で{write-te}も{kamaimasen}', 'Tulis dalam bahasa Inggris juga tidak apa-apa.', 'You may write it in English.'),
              ('{here}に{oite}も{kamaimasen}', 'Taruh di sini juga tidak apa-apa.', 'You can leave it here.'),
          ])
    s.pat('koto-wa-nai', 'V(kamus)ことはない',
          ('Pakai ことはありません untuk menenangkan, "tidak perlu".', 'Use ことはありません to reassure, "there is no need".'),
          ('Pakai ことはありません sesudah kata kerja bentuk kamus untuk arti "tidak perlu"', 'Use ことはありません after a dictionary-form verb to mean "no need to"'),
          ('Tidak perlu', 'No need'),
          ['aseru-v', 'enryo', 'wazawaza', 'fuyou', 'hissu', 'fuan', 'anshin'], [
              ('{worry-n}{do-v}ことはありません', 'Tidak perlu khawatir.', 'There is no need to worry.'),
              ('{aseru-v}ことはありません', 'Tidak perlu panik.', 'There is no need to rush.'),
              ('{enryo}{do-v}ことはありません', 'Tidak perlu sungkan.', 'There is no need to hold back.'),
              ('{wazawaza}{come-v}ことはありません', 'Tidak perlu repot-repot datang.', 'There is no need to come all the way.'),
              ('{taxi}で{go-v}ことはありません', 'Tidak perlu naik taksi.', 'There is no need to take a taxi.'),
          ])
    return s.build()


def s10(kanji):
    s = SrcPaw(10, ('Rapat kantor', 'Office meeting'), [
        W('chiiki', 'ちいき', 'daerah', 'region', '地域'),
        W('hougen', 'ほうげん', 'dialek', 'dialect', '方言'),
        W('kangaekata', 'かんがえかた', 'cara berpikir', 'way of thinking', '考え方'),
        W('shuukan', 'しゅうかん', 'kebiasaan', 'custom', '習慣'),
        F('chigaimasu', 'ちがいます', 'berbeda', 'differs', '違います'),
        W('kujou', 'くじょう', 'keluhan', 'complaint', '苦情'),
        W('teinei', 'ていねい', 'sopan, teliti', 'polite, careful', '丁寧'),
        W('meue', 'めうえ', 'orang yang lebih senior', 'superior, senior', '目上'),
        W('henji', 'へんじ', 'balasan', 'reply', '返事'),
        W('anken', 'あんけん', 'urusan, proyek', 'matter, case', '案件'),
        W('shiryou', 'しりょう', 'bahan, dokumen', 'materials', '資料'),
        W('happyou', 'はっぴょう', 'presentasi', 'presentation', '発表'),
        W('chousa', 'ちょうさ', 'survei', 'survey', '調査'),
        F('hanashiaimasu', 'はなしあいます', 'berdiskusi', 'discuss', '話し合います'),
        W('sorezore', 'それぞれ', 'masing-masing', 'each, respectively'),
        W('chigai', 'ちがい', 'perbedaan', 'difference', '違い'),
        W('tokuchou', 'とくちょう', 'ciri khas, karakteristik', 'characteristic, feature', '特徴'),
        W('kadai', 'かだい', 'tugas, isu utama', 'task, issue', '課題'),
        W('taisaku', 'たいさく', 'langkah penanggulangan', 'countermeasure', '対策'),
        W('risuku', 'リスク', 'risiko', 'risk'),
        W('kouka', 'こうか', 'efek, khasiat', 'effect, effectiveness', '効果'),
        W('hanashiai', 'はなしあい', 'perundingan, diskusi', 'talk, discussion', '話し合い'),
        W('ketsuron', 'けつろん', 'kesimpulan', 'conclusion', '結論'),
        W('kettei', 'けってい', 'keputusan', 'decision', '決定'),
    ], kanji)
    s.pat('niyotte', 'Nによって',
          ('Pakai Nによって untuk hal yang berbeda-beda tergantung N.', 'Use Nによって for things that vary depending on N.'),
          ('Pakai によって sesudah kata benda untuk arti "tergantung" atau "tiap"', 'Use によって after a noun to mean "depending on"'),
          ('Tergantung', 'Depending on'),
          ['chiiki', 'hougen', 'kangaekata', 'shuukan', 'chigaimasu', 'sorezore', 'chigai', 'tokuchou'], [
              ('{chiiki}によって{hougen}が{chigaimasu}', 'Dialek berbeda-beda tergantung daerah.', 'Dialects differ by region.'),
              ('{person}によって{kangaekata}が{chigaimasu}', 'Cara berpikir berbeda tiap orang.', 'Ways of thinking differ from person to person.'),
              ('{country}によって{shuukan}が{chigaimasu}', 'Kebiasaan berbeda tiap negara.', 'Customs differ by country.'),
              ('{shop}によって{price-n}が{chigaimasu}', 'Harga berbeda tergantung toko.', 'Prices differ by shop.'),
              ('{season}によって{osaka}の{scenery}が{kawarimasu}', 'Pemandangan Osaka berubah tergantung musim.', 'Osaka\'s scenery changes with the seasons.'),
          ])
    s.pat('nitaishite', 'Nに対して',
          ('Pakai Nに対して untuk sikap atau tindakan yang ditujukan ke N.', 'Use Nに対して for an attitude or action aimed at N.'),
          ('Pakai に対して sesudah orang atau hal untuk arti "terhadap"', 'Use に対して after a person or thing to mean "toward"'),
          ('Terhadap', 'Toward'),
          ['kujou', 'teinei', 'meue', 'henji', 'kadai', 'taisaku', 'risuku', 'kouka'], [
              ('{customer}にたいして{teinei}に{speak-masu}', 'Saya bicara dengan sopan terhadap pelanggan.', 'I speak politely to customers.',
               ['{customer}に対して{teinei}に{speak-masu}']),
              ('{meue}の{person}にたいして{teinei}な{word-n}を{use-masu}', 'Terhadap orang yang lebih senior, saya memakai kata-kata sopan.', 'I use polite words toward my seniors.',
               ['{meue}の{person}に対して{teinei}な{word-n}を{use-masu}']),
              ('{kujou}にたいして{hayaku}{henji}を{do-v}べきです', 'Terhadap keluhan, seharusnya kita cepat membalas.', 'You should reply to complaints quickly.',
               ['{kujou}に対して{hayaku}{henji}を{do-v}べきです']),
              ('{customer}の{kujou}にたいして{boss}が{setsumeishimasu}', 'Direktur memberi penjelasan terhadap keluhan pelanggan.', 'The president explains in response to the customer\'s complaint.'),
              ('{shinjin}にたいして{kind-na}です', 'Dia baik terhadap pegawai baru.', 'They are kind to newcomers.'),
          ])
    s.pat('nikanshite', 'Nに関して',
          ('Pakai Nに関して untuk topik yang dibicarakan, lebih resmi dari について.', 'Use Nに関して for the topic at hand; it is more formal than について.'),
          ('Pakai に関して sesudah kata benda untuk arti "mengenai"', 'Use に関して after a noun to mean "regarding"'),
          ('Mengenai', 'Regarding'),
          ['anken', 'shiryou', 'happyou', 'chousa', 'hanashiaimasu', 'hanashiai', 'ketsuron', 'kettei'], [
              ('{this-n}{anken}にかんして{shiryou}を{send-mashita}', 'Saya sudah mengirim bahan mengenai urusan ini.', 'I sent materials regarding this matter.',
               ['{this-n}{anken}に関して{shiryou}を{send-mashita}']),
              ('{osaka}の{rekishi}にかんして{happyou}をします', 'Saya presentasi mengenai sejarah Osaka.', 'I will give a presentation on the history of Osaka.',
               ['{osaka}の{rekishi}に関して{happyou}をします']),
              ('{chousa}にかんして{question-n}があります', 'Saya punya pertanyaan mengenai survei.', 'I have a question regarding the survey.',
               ['{chousa}に関して{question-n}があります']),
              ('{safe-na}にかんして{meeting-n}で{hanashiaimasu}', 'Kami berdiskusi mengenai keamanan di rapat.', 'We discuss safety at the meeting.'),
              ('{chousa}にかんして{boss}に{contact-masu}', 'Saya menghubungi direktur mengenai survei.', 'I will contact the president about the survey.'),
          ])
    return s.build()


def s11(kanji):
    s = SrcPaw(11, ('Tawa Osaka', 'Osaka laughs'), [
        W('manzai', 'まんざい', 'manzai (lawak duet)', 'manzai (comic duo)', '漫才'),
        W('geinin', 'げいにん', 'pelawak', 'comedian', '芸人'),
        F('okotta', 'おこった', 'marah (lampau)', 'got angry', '怒った'),
        F('wakaranai', 'わからない', 'tidak mengerti', 'not understand', '分からない'),
        F('shitteiru', 'しっている', 'tahu', 'know', '知っている'),
        F('iwanai', 'いわない', 'tidak bilang', 'not say', '言わない'),
        F('dekinai', 'できない', 'tidak bisa', 'cannot'),
        W('monku', 'もんく', 'protes, keluhan', 'grumbling', '文句'),
        W('nanimo', 'なにも', 'apa pun (+negatif)', 'nothing (+negative)', '何も'),
        F('shinai', 'しない', 'tidak melakukan', 'not do'),
        F('iiyou', 'いいよう', 'cara bilang', 'way of saying', '言いよう'),
        F('shirabeyou', 'しらべよう', 'cara mencari tahu', 'way to look up', '調べよう'),
        F('naoshiyou', 'なおしよう', 'cara memperbaiki', 'way to fix', '直しよう'),
        F('renrakushiyou', 'れんらくしよう', 'cara menghubungi', 'way to contact', '連絡しよう'),
        W('joudan', 'じょうだん', 'candaan, gurauan', 'joke', '冗談'),
        W('honki', 'ほんき', 'serius, sungguh-sungguh', 'seriousness', '本気'),
        W('himitsu', 'ひみつ', 'rahasia', 'secret', '秘密'),
        W('fuman', 'ふまん', 'ketidakpuasan', 'dissatisfaction', '不満'),
        W('shitsubou', 'しつぼう', 'kekecewaan', 'disappointment', '失望'),
        W('mattaku', 'まったく', 'sama sekali', 'completely, entirely', '全く'),
        W('nattoku', 'なっとく', 'paham dan menerima', 'consent, understanding', '納得'),
    ], kanji)
    s.pat('furi', 'V(た/ない/ている)ふりをする',
          ('Pakai 〜ふりをします untuk berpura-pura.', 'Use 〜ふりをします for pretending.'),
          ('Pakai ふりをしました sesudah bentuk た, ない, atau ている untuk arti "pura-pura"', 'Use ふりをしました after a た, ない, or ている form to mean "pretended"'),
          ('Pura-pura', 'Pretend'),
          ['manzai', 'geinin', 'okotta', 'wakaranai', 'joudan', 'honki', 'himitsu'], [
              ('{shiranai}ふりをしました', 'Saya pura-pura tidak tahu.', 'I pretended not to know.'),
              ('{neteiru}ふりをしました', 'Saya pura-pura tidur.', 'I pretended to be asleep.'),
              ('{geinin}は{okotta}ふりをしました', 'Pelawak itu pura-pura marah.', 'The comedian pretended to be angry.'),
              ('{manzai}では{wakaranai}ふりをします', 'Di manzai, ada yang pura-pura tidak mengerti.', 'In manzai, one of them pretends not to understand.'),
              ('{friend}は{healthy}なふりをしました', 'Teman saya pura-pura sehat.', 'My friend pretended to be fine.'),
          ])
    s.pat('kuseni', '〜くせに',
          ('Pakai 〜くせに untuk mengkritik, "padahal ..., kok ...".', 'Use 〜くせに to criticize, "even though ..., still ...".'),
          ('Pakai くせに di tengah kalimat untuk arti "padahal" dengan nada kesal', 'Use くせに in the middle of a sentence to mean "even though", with annoyance'),
          ('Padahal', 'Even though'),
          ['shitteiru', 'iwanai', 'dekinai', 'monku', 'nanimo', 'shinai', 'fuman', 'shitsubou'], [
              ('{shitteiru}くせに{iwanai}', 'Padahal tahu, kok nggak bilang.', 'You know, yet you will not say.'),
              ('{dekinai}くせに{monku}を{say-v}', 'Padahal nggak bisa, kok protes melulu.', 'You cannot do it, yet you complain.'),
              ('{nanimo}{shinai}くせに{monku}を{say-v}', 'Padahal nggak ngapa-ngapain, kok protes.', 'You do nothing, yet you complain.'),
              ('{unskilled}なくせに{song}が{like-na}です', 'Padahal nggak jago, dia suka nyanyi.', 'They are bad at it, yet they love singing.'),
              ('{osakajin}のくせに{takoyaki}が{dislike-na}です', 'Padahal orang Osaka, kok nggak suka takoyaki.', 'They are from Osaka, yet they dislike takoyaki.'),
          ])
    s.pat('you-ga-nai', 'V(ます)ようがない',
          ('Pakai 〜ようがありません untuk hal yang tidak ada caranya.', 'Use 〜ようがありません when there is no way to do something.'),
          ('Pakai ようがありません sesudah batang kata kerja untuk arti "tidak ada cara"', 'Use ようがありません after a verb stem to mean "there is no way to"'),
          ('Tidak ada cara', 'No way to'),
          ['iiyou', 'shirabeyou', 'naoshiyou', 'renrakushiyou', 'mattaku', 'nattoku'], [
              ('{juusho}が{wakaranai}と、{renrakushiyou}がありません', 'Tanpa alamat, tak ada cara menghubungi.', 'No address, no way to contact them.'),
              ('{this-n}{clock}は{naoshiyou}がありません', 'Jam ini tak ada cara diperbaiki.', 'There is no way to fix this watch.'),
              ('{subarashii}としか{iiyou}がありません', 'Cuma bisa bilang luar biasa.', 'All I can say is wonderful.'),
              ('{denwabangou}が{wakaranai}と、{renrakushiyou}がありません', 'Tanpa nomor, tak ada cara menghubungi.', 'No number, no way to contact them.'),
              ('{netto}が{tsukaemasen}から、{shirabeyou}がありません', 'Internet mati, tak ada cara mencari tahu.', 'The internet is down, no way to check.'),
          ])
    return s.build()


def s12(kanji):
    s = SrcPaw(12, ('Cuaca dan kejadian', 'Weather and moments'), [
        W('ippou', 'いっぽう', 'terus-menerus (makin)', 'keeps on (more and more)', '一方'),
        W('kankoukyaku', 'かんこうきゃく', 'turis', 'tourist', '観光客'),
        W('bukka', 'ぶっか', 'harga barang', 'prices', '物価'),
        W('heru-v', 'へる', 'berkurang', 'to decrease', '減る'),
        F('deta', 'でた', 'keluar (lampau)', 'went out', '出た'),
        F('suwatta', 'すわった', 'duduk (lampau)', 'sat down', '座った'),
        F('haittekimashita', 'はいってきました', 'masuk (ke sini)', 'came in', '入ってきました'),
        W('saichuu', 'さいちゅう', 'sedang di tengah-tengah', 'in the middle of', '最中'),
        W('teiden', 'ていでん', 'mati listrik', 'power outage', '停電'),
        W('shiai', 'しあい', 'pertandingan', 'match, game', '試合'),
        F('kakattekimashita', 'かかってきました', 'masuk (telepon)', 'came in (a call)'),
        W('henka', 'へんか', 'perubahan', 'change, shift', '変化'),
        W('masumasu', 'ますます', 'semakin, kian', 'increasingly'),
        W('zouka', 'ぞうか', 'peningkatan', 'increase', '増加'),
        W('genshou', 'げんしょう', 'penurunan', 'decrease', '減少'),
        W('kyuugeki', 'きゅうげき', 'mendadak, drastis', 'sudden, rapid', '急激'),
        W('kyoufuu', 'きょうふう', 'angin kencang', 'strong wind', '強風'),
        W('niji', 'にじ', 'pelangi', 'rainbow', '虹'),
        W('shidaini', 'しだいに', 'lama-kelamaan, berangsur', 'gradually', '次第に'),
        W('chuudan', 'ちゅうだん', 'penghentian sementara', 'interruption, pause', '中断'),
        W('toraburu', 'トラブル', 'masalah, kendala', 'trouble, glitch'),
        W('songai', 'そんがい', 'kerugian', 'damage, loss', '損害'),
        W('eikyou', 'えいきょう', 'pengaruh, dampak', 'influence, effect', '影響'),
    ], kanji)
    s.pat('ippou', 'V(kamus)一方だ',
          ('Pakai 〜一方です untuk perubahan yang terus berlanjut ke satu arah.', 'Use 〜一方です for a change that keeps going one way.'),
          ('Pakai 一方です sesudah kata kerja perubahan bentuk kamus untuk arti "terus makin"', 'Use 一方です after a dictionary-form verb of change to mean "keeps on"'),
          ('Terus makin', 'More and more'),
          ['ippou', 'kankoukyaku', 'bukka', 'heru-v', 'henka', 'masumasu', 'zouka', 'genshou'], [
              ('{osaka}の{kankoukyaku}は{fueru-v}{ippou}です', 'Turis di Osaka terus bertambah.', 'Tourists in Osaka keep increasing.'),
              ('{bukka}は{agaru-v}{ippou}です', 'Harga barang terus naik.', 'Prices keep going up.'),
              ('{kion}は{sagaru-v}{ippou}です', 'Suhu udara terus turun.', 'The temperature keeps dropping.'),
              ('{chokin}は{heru-v}{ippou}です', 'Tabungan saya terus berkurang.', 'My savings keep shrinking.'),
              ('{work-n}は{fueru-v}{ippou}です', 'Pekerjaan terus bertambah.', 'Work keeps piling up.'),
          ], writes=2)
    s.pat('totan', 'V(た)とたん',
          ('Pakai 〜たとたん untuk hal yang terjadi tepat sesudahnya, sering tak terduga.', 'Use 〜たとたん for something that happens right after, often unexpectedly.'),
          ('Pakai とたん sesudah bentuk た untuk arti "begitu"', 'Use とたん after the た form to mean "the moment"'),
          ('Begitu', 'The moment'),
          ['deta', 'suwatta', 'haittekimashita', 'kyuugeki', 'kyoufuu', 'niji', 'shidaini'], [
              ('{outside}に{deta}とたん、{rain}が{furidashimashita}', 'Begitu keluar, hujan turun.', 'The moment I stepped out, it started to rain.'),
              ('{seki-seat}に{suwatta}とたん、{sleep-mashita}', 'Begitu duduk di kursi, saya langsung tidur.', 'The moment I sat down in my seat, I fell asleep.',
               ['{suwatta}とたん、{sleep-mashita}']),
              ('{window}を{aketa}とたん、{wind}が{haittekimashita}', 'Begitu jendela dibuka, angin masuk.', 'The moment I opened the window, the wind came in.'),
              ('{fireworks}が{hajimatta}とたん、{child}が{nakidashimashita}', 'Begitu kembang api mulai, anak itu menangis.', 'As soon as the fireworks started, the child burst into tears.'),
              ('{station}を{deta}とたん、{rain}が{furidashimashita}', 'Begitu keluar dari stasiun, hujan turun.', 'The moment I left the station, it started to rain.'),
          ])
    s.pat('saichuu', 'Nの最中に',
          ('Pakai Nの最中に untuk kejadian yang menyela di tengah kegiatan.', 'Use Nの最中に for something that interrupts in the middle of an activity.'),
          ('Pakai の最中に sesudah kegiatan untuk arti "di tengah-tengah"', 'Use の最中に after an activity to mean "in the middle of"'),
          ('Di tengah-tengah', 'In the middle of'),
          ['saichuu', 'teiden', 'shiai', 'kakattekimashita', 'chuudan', 'toraburu', 'songai', 'eikyou'], [
              ('{meeting-n}の{saichuu}に{phone-n}が{kakattekimashita}', 'Di tengah rapat, ada telepon masuk.', 'A call came in in the middle of the meeting.'),
              ('{meal-n}の{saichuu}に{teiden}になりました', 'Di tengah makan, listrik padam.', 'The power went out in the middle of the meal.'),
              ('{shiai}の{saichuu}に{rain}が{furidashimashita}', 'Di tengah pertandingan, hujan mulai turun.', 'It started to rain in the middle of the game.'),
              ('{class-n}の{saichuu}に{sleep-mashita}', 'Saya tertidur di tengah pelajaran.', 'I fell asleep in the middle of class.'),
              ('{shiai}の{saichuu}に{teiden}になりました', 'Di tengah pertandingan, listrik padam.', 'The power went out in the middle of the game.'),
          ])
    return s.build()


def s13(kanji):
    s = SrcPaw(13, ('Tetangga', 'Neighbors'), [
        F('okurenai', 'おくれない', 'tidak terlambat', 'not be late', '遅れない'),
        W('memo', 'メモ', 'catatan', 'memo'),
        W('ookiku', 'おおきく', 'dengan keras, besar', 'loudly, big', '大きく'),
        F('hikanai', 'ひかない', 'tidak kena (masuk angin)', 'not catch (a cold)', '引かない'),
        F('taberarenai', 'たべられない', 'tidak bisa makan', 'cannot eat', '食べられない'),
        F('ikenai', 'いけない', 'tidak bisa pergi', 'cannot go', '行けない'),
        F('yomenai', 'よめない', 'tidak bisa membaca', 'cannot read', '読めない'),
        W('kotowaru-v', 'ことわる', 'menolak', 'to turn down', '断る'),
        W('nomikai', 'のみかい', 'acara minum-minum', 'drinking party', '飲み会'),
        W('tanomi', 'たのみ', 'permintaan', 'request', '頼み'),
        W('joutai', 'じょうたい', 'keadaan, status', 'state, condition', '状態'),
        W('kouritsu', 'こうりつ', 'efisiensi', 'efficiency', '効率'),
        W('meikaku', 'めいかく', 'jelas, tegas', 'clear, distinct', '明確'),
        W('bunkatsu', 'ぶんかつ', 'pembagian, pemecahan', 'division, splitting', '分割'),
        W('touitsu', 'とういつ', 'penyatuan, keseragaman', 'unification', '統一'),
        W('chousei', 'ちょうせい', 'penyesuaian, koordinasi', 'adjustment', '調整'),
        W('shiriai', 'しりあい', 'kenalan', 'acquaintance', '知り合い'),
        W('kouryuu', 'こうりゅう', 'pertukaran, interaksi', 'exchange, interaction', '交流'),
        W('shinyou', 'しんよう', 'kepercayaan, kredibilitas', 'confidence, credit', '信用'),
    ], kanji)
    s.pat('youni-mokuteki', 'V(kamus/ない)ように',
          ('Pakai 〜ように untuk tujuan yang berupa keadaan, "supaya".', 'Use 〜ように for a goal that is a state, "so that".'),
          ('Pakai ように sesudah bentuk kamus atau ない untuk arti "supaya"', 'Use ように after a dictionary or ない form to mean "so that"'),
          ('Supaya', 'So that'),
          ['okurenai', 'memo', 'ookiku', 'hikanai', 'joutai', 'kouritsu', 'meikaku'], [
              ('{forget-nai}ように{memo}をします', 'Saya mencatat supaya tidak lupa.', 'I take notes so I will not forget.'),
              ('{okurenai}ように{hayaku}{leave-masu}', 'Saya berangkat lebih awal supaya tidak terlambat.', 'I leave early so I will not be late.'),
              ('{kikoeru}ように{ookina}{koe}で{speak-masu}', 'Saya bicara dengan suara keras supaya terdengar.', 'I speak in a loud voice so people can hear.'),
              ('{kaze-cold}を{hikanai}ように{atsugi}をします', 'Saya pakai baju tebal supaya tidak masuk angin.', 'I dress warmly so I will not catch a cold.'),
              ('{maniau-v}ように{taxi}に{ride-masu}', 'Saya naik taksi supaya keburu.', 'I take a taxi so I will make it in time.'),
          ])
    s.pat('nai-koto-wa-nai', 'V(ない)ことはない',
          ('Pakai 〜ないことはないです untuk "bukannya tidak", jawaban yang setengah setuju.', 'Use 〜ないことはないです for "it is not that I cannot", a half-yes.'),
          ('Pakai ことはないです sesudah bentuk ない untuk arti "bukannya tidak"', 'Use ことはないです after the ない form to mean "it is not that ... not"'),
          ('Bukannya tidak', 'Not that I cannot'),
          ['taberarenai', 'ikenai', 'yomenai', 'bunkatsu', 'touitsu', 'chousei'], [
              ('{nattou}は{taberarenai}ことはないです', 'Natto bukannya tidak bisa saya makan.', 'It is not that I cannot eat natto.'),
              ('{bicycle}で{ikenai}ことはないです', 'Bukannya tidak bisa pergi naik sepeda.', 'It is not impossible to go by bike.'),
              ('{kanji-n}は{yomenai}ことはないです', 'Kanji bukannya tidak bisa saya baca.', 'It is not that I cannot read kanji.'),
              ('{osaka}の{hougen}は{wakaranai}ことはないです', 'Dialek Osaka bukannya tidak saya mengerti.', 'It is not that I do not understand the Osaka dialect.'),
              ('{english-lang}は{dekinai}ことはないです', 'Bahasa Inggris bukannya tidak bisa.', 'It is not that I cannot speak English.'),
          ])
    s.pat('wake-ni-wa-ikanai', 'V(kamus/ない)わけにはいかない',
          ('Pakai 〜わけにはいきません untuk hal yang tidak boleh dilakukan karena keadaan.', 'Use 〜わけにはいきません for something you cannot do because of the situation.'),
          ('Pakai わけにはいきません sesudah kata kerja untuk arti "tidak bisa begitu saja"', 'Use わけにはいきません after a verb to mean "I cannot afford to"'),
          ('Tidak bisa begitu', 'Cannot afford to'),
          ['kotowaru-v', 'nomikai', 'tanomi', 'shiriai', 'kouryuu', 'shinyou'], [
              ('{boss}の{tanomi}を{kotowaru-v}わけにはいきません', 'Saya tidak bisa menolak permintaan direktur.', 'I cannot turn down the president\'s request.'),
              ('{tomorrow}は{exam-n}だから、{rest-v}わけにはいきません', 'Besok ujian, jadi saya tidak bisa bolos.', 'There is an exam tomorrow, so I cannot take the day off.'),
              ('{nomikai}に{go-nai}わけにはいきません', 'Saya tidak bisa tidak datang ke acara minum.', 'I cannot skip the drinking party.'),
              ('{jichikai}の{work-n}を{kotowaru-v}わけにはいきません', 'Saya tidak bisa menolak tugas dari asosiasi warga.', 'I cannot refuse the neighborhood association\'s job.'),
              ('{medicine}を{drink-ta}から、{drive-n}するわけにはいきません', 'Saya sudah minum obat, jadi tidak bisa menyetir.', 'I took medicine, so I cannot drive.'),
          ])
    return s.build()


def s14(kanji):
    s = SrcPaw(14, ('Kenangan', 'Memories'), [
        W('kodomonokoro', 'こどものころ', 'masa kecil', 'childhood', '子供の頃', '子どもの頃'),
        F('asonda', 'あそんだ', 'bermain (lampau)', 'played', '遊んだ'),
        W('osananajimi', 'おさななじみ', 'teman masa kecil', 'childhood friend', '幼なじみ'),
        F('kenkashita', 'けんかした', 'bertengkar (lampau)', 'quarreled', '喧嘩した'),
        W('tsuzukeru-v', 'つづける', 'meneruskan', 'to keep doing', '続ける'),
        W('hayane', 'はやね', 'tidur cepat', 'going to bed early', '早寝'),
        F('kurikaeshite', 'くりかえして', 'berulang-ulang', 'over and over', '繰り返して'),
        W('kiroku', 'きろく', 'catatan', 'record', '記録'),
        W('kurou', 'くろう', 'susah payah', 'hardship', '苦労'),
        W('ureshii', 'うれしい', 'senang', 'happy', '嬉しい'),
        W('shippai', 'しっぱい', 'kegagalan', 'failure', '失敗'),
        W('seikou', 'せいこう', 'keberhasilan', 'success', '成功'),
        F('dekimashita', 'できました', 'berhasil, bisa', 'was able to'),
        W('kenka', 'けんか', 'pertengkaran', 'quarrel, fight', '喧嘩'),
        W('nakanaori', 'なかなおり', 'berbaikan kembali', 'reconciliation', '仲直り'),
        W('keizoku', 'けいぞく', 'kelanjutan', 'continuation', '継続'),
        W('kaizen', 'かいぜん', 'perbaikan, peningkatan', 'improvement', '改善'),
        W('baransu', 'バランス', 'keseimbangan', 'balance'),
        W('juuyou', 'じゅうよう', 'penting, krusial', 'important', '重要'),
        W('seichou', 'せいちょう', 'pertumbuhan, perkembangan', 'growth', '成長'),
        W('konnan', 'こんなん', 'sulit, kesukaran', 'difficulty', '困難'),
    ], kanji)
    s.pat('mono-da', 'V(た)ものだ',
          ('Pakai 〜たものです untuk mengenang kebiasaan di masa lalu.', 'Use 〜たものです to recall a past habit.'),
          ('Pakai ものです sesudah bentuk た untuk arti "dulu sering"', 'Use ものです after the た form to mean "used to"'),
          ('Dulu sering', 'Used to'),
          ['kodomonokoro', 'asonda', 'osananajimi', 'kenkashita', 'kenka', 'nakanaori'], [
              ('{kodomonokoro}は{often}{river}で{asonda}ものです', 'Waktu kecil, saya dulu sering main di sungai.', 'As a kid, I used to play in the river a lot.'),
              ('{osananajimi}とは{often}{kenkashita}ものです', 'Dulu saya sering bertengkar dengan teman masa kecil.', 'I used to fight a lot with my childhood friend.'),
              ('{student}の{toki}は{every-day}{udon}を{eat-ta}ものです', 'Waktu pelajar, dulu saya makan udon tiap hari.', 'As a student, I used to eat udon every day.'),
              ('{mukashi}は{this-n}{shoutengai}で{often}{shopping}を{do-ta}ものです', 'Dulu saya sering belanja di jalan pertokoan ini.', 'I used to shop on this street a lot.'),
              ('{kodomonokoro}は{often}{grandma}の{house}へ{go-ta}ものです', 'Waktu kecil, dulu saya sering ke rumah nenek.', 'As a kid, I often went to grandma\'s house.'),
          ])
    s.pat('koto-da', 'V(kamus)ことだ',
          ('Pakai 〜ことです untuk memberi saran yang penting.', 'Use 〜ことです to give important advice.'),
          ('Pakai ことです sesudah kata kerja bentuk kamus untuk arti "kuncinya"', 'Use ことです after a dictionary-form verb to mean "the key is to"'),
          ('Kuncinya', 'The key is'),
          ['tsuzukeru-v', 'hayane', 'kurikaeshite', 'kiroku', 'keizoku', 'kaizen', 'baransu', 'juuyou'], [
              ('{japanese-lang}が{skilled}になりたいなら、{every-day}{tsuzukeru-v}ことです', 'Kalau mau jago bahasa Jepang, kuncinya terus belajar tiap hari.', 'If you want to get good at Japanese, the key is to keep at it every day.'),
              ('{tsukareta}{toki}は{hayane}{do-v}ことです', 'Kalau capek, sebaiknya tidur cepat.', 'When you are tired, the best thing is to go to bed early.'),
              ('{kanji-n}は{kurikaeshite}{write-v}ことです', 'Untuk kanji, kuncinya menulis berulang-ulang.', 'With kanji, the key is to write them over and over.'),
              ('{kaze-cold}の{toki}は{slowly}{rest-v}ことです', 'Kalau masuk angin, sebaiknya istirahat yang cukup.', 'When you have a cold, the best thing is to rest well.'),
              ('{every-day}の{kiroku}を{tsuzukeru-v}ことです', 'Kuncinya terus mencatat setiap hari.', 'The key is to keep a daily record.'),
          ])
    s.pat('karakoso', '〜からこそ',
          ('Pakai 〜からこそ untuk menegaskan alasan, "justru karena".', 'Use 〜からこそ to stress the reason, "precisely because".'),
          ('Pakai からこそ sesudah alasan untuk arti "justru karena"', 'Use からこそ after a reason to mean "precisely because"'),
          ('Justru karena', 'Precisely because'),
          ['kurou', 'ureshii', 'shippai', 'seikou', 'dekimashita', 'seichou', 'konnan'], [
              ('{kurou}{do-ta}からこそ、{goukaku}が{ureshii}です', 'Justru karena susah payah, lulusnya terasa senang.', 'Precisely because it was hard, passing feels so good.'),
              ('{shippai}{do-ta}からこそ、{seikou}{dekimashita}', 'Justru karena pernah gagal, saya bisa berhasil.', 'It is precisely because I failed that I could succeed.'),
              ('{nakama}と{together}だからこそ、{effort-masu}', 'Justru karena bersama teman-teman, saya bisa berjuang.', 'It is because I am with my buddies that I can keep going.'),
              ('{osaka}が{like-na}だからこそ、{here}に{live-te-imasu}', 'Justru karena suka Osaka, saya tinggal di sini.', 'It is precisely because I love Osaka that I live here.'),
              ('{taisetsu}な{friend}だからこそ、{hakkiri}{say-masu}', 'Justru karena teman yang berharga, saya bicara terus terang.', 'It is because you are a dear friend that I speak frankly.'),
          ])
    return s.build()


def s15(kanji):
    s = SrcPaw(15, ('Dibanding kota lain', 'Compared to other cities'), [
        F('kurabete', 'くらべて', 'dibandingkan', 'compared', '比べて'),
        W('kousuiryou', 'こうすいりょう', 'curah hujan', 'rainfall', '降水量'),
        W('jinkou', 'じんこう', 'jumlah penduduk', 'population', '人口'),
        F('fuemashita', 'ふえました', 'bertambah', 'increased', '増えました'),
        W('nenrei', 'ねんれい', 'usia', 'age', '年齢'),
        W('wakai', 'わかい', 'muda', 'young', '若い'),
        W('ryou', 'りょう', 'porsi, jumlah', 'amount, portion', '量'),
        W('oshare', 'おしゃれ', 'modis', 'stylish'),
        W('shoshinsha', 'しょしんしゃ', 'pemula', 'beginner', '初心者'),
        W('umai', 'うまい', 'jago', 'good at'),
        W('ryuuchou', 'りゅうちょう', 'lancar (bicara)', 'fluent', '流暢'),
        W('kotonaru', 'ことなる', 'berbeda', 'to differ', '異なる'),
        W('hitoshii', 'ひとしい', 'sama, setara', 'equal', '等しい'),
        W('heikin', 'へいきん', 'rata-rata', 'average', '平均'),
        W('wariai', 'わりあい', 'proporsi, rasio', 'ratio, proportion', '割合'),
        W('goukei', 'ごうけい', 'jumlah total', 'total, sum', '合計'),
        W('kanari', 'かなり', 'cukup, lumayan', 'fairly, quite'),
        W('fukuzatsu', 'ふくざつ', 'rumit, kompleks', 'complicated', '複雑'),
        W('tanjun', 'たんじゅん', 'sederhana, simpel', 'simple', '単純'),
        W('saiten', 'さいてん', 'pemberian nilai, koreksi', 'grading, scoring', '採点'),
    ], kanji)
    s.pat('nikurabete', 'Nに比べて',
          ('Pakai Nに比べて untuk membandingkan dengan N.', 'Use Nに比べて to compare with N.'),
          ('Pakai に比べて sesudah kata benda untuk arti "dibanding"', 'Use に比べて after a noun to mean "compared to"'),
          ('Dibanding', 'Compared to'),
          ['kurabete', 'kousuiryou', 'jinkou', 'fuemashita', 'kotonaru', 'hitoshii', 'heikin'], [
              ('{tokyo}に{kurabete}、{osaka}は{yachin}が{cheap}です', 'Dibanding Tokyo, uang sewa di Osaka murah.', 'Compared to Tokyo, rent in Osaka is cheap.'),
              ('{last-year}に{kurabete}、{kankoukyaku}が{fuemashita}', 'Dibanding tahun lalu, turisnya bertambah.', 'Compared to last year, there are more tourists.'),
              ('{kobe}に{kurabete}、{osaka}は{jinkou}が{many-a}です', 'Dibanding Kobe, penduduk Osaka banyak.', 'Compared to Kobe, Osaka has a large population.'),
              ('{this-year}は{last-year}に{kurabete}{kousuiryou}が{few-a}です', 'Tahun ini curah hujannya sedikit dibanding tahun lalu.', 'This year there is less rainfall than last year.'),
              ('{bus}に{kurabete}、{subway}は{fast-a}です', 'Dibanding bus, kereta bawah tanah cepat.', 'Compared to the bus, the subway is fast.'),
          ])
    s.pat('wari-ni', '〜わりに',
          ('Pakai 〜わりに untuk hasil yang tidak sesuai dugaan, "untuk ukuran".', 'Use 〜わりに for a result that does not match what you expect, "for".'),
          ('Pakai わりに sesudah kata sifat atau Nの untuk arti "untuk ukuran"', 'Use わりに after an adjective or Nの to mean "considering"'),
          ('Untuk ukuran', 'Considering'),
          ['nenrei', 'wakai', 'ryou', 'oshare', 'wariai', 'goukei', 'kanari'], [
              ('{this-n}{shop}は{price-n}のわりに{ryou}が{many-a}です', 'Toko ini porsinya banyak untuk ukuran harganya.', 'This shop gives big portions for the price.'),
              ('{nenrei}のわりに{wakai}です', 'Dia kelihatan muda untuk ukuran usianya.', 'They look young for their age.'),
              ('{benkyou}{do-ta}わりに{exam-n}が{dame-na}でした', 'Untuk ukuran sudah belajar, ujiannya jelek.', 'For all my studying, the exam went badly.'),
              ('{cheap}わりに{oshare}な{clothes}です', 'Untuk ukuran murah, bajunya modis.', 'These clothes are stylish for how cheap they are.'),
              ('{osaka}は{lively}なわりに{yachin}が{cheap}です', 'Untuk ukuran kota seramai itu, sewa di Osaka murah.', 'For how lively it is, rent in Osaka is cheap.'),
          ])
    s.pat('nishitewa', 'Nにしては',
          ('Pakai Nにしては untuk hasil yang mengejutkan bila dilihat dari N.', 'Use Nにしては for a result that is surprising given N.'),
          ('Pakai にしては sesudah kata benda untuk arti "untuk ukuran"', 'Use にしては after a noun to mean "for a"'),
          ('Untuk ukuran', 'For a'),
          ['shoshinsha', 'umai', 'ryuuchou', 'fukuzatsu', 'tanjun', 'saiten'], [
              ('{foreigner}にしては、{japanese-lang}が{skilled}です', 'Untuk ukuran orang asing, bahasa Jepangnya jago.', 'For a foreigner, their Japanese is good.'),
              ('{shoshinsha}にしては、{umai}です', 'Untuk ukuran pemula, dia jago.', 'For a beginner, they are good.'),
              ('{winter}にしては、{warm}です', 'Untuk ukuran musim dingin, cuacanya hangat.', 'It is warm for winter.'),
              ('{osakajin}にしては、{quiet}な{person}です', 'Untuk ukuran orang Osaka, dia pendiam.', 'For an Osaka local, they are quiet.'),
              ('{hajimete}にしては、{ryuuchou}に{speak-masu}', 'Untuk ukuran pertama kali, dia bicara dengan lancar.', 'For a first time, they speak fluently.'),
          ])
    return s.build()


def s16(kanji):
    s = SrcPaw(16, ('Pamitan Osaka', 'Farewell to Osaka'), [
        W('tatoe', 'たとえ', 'sekalipun', 'even if'),
        F('hanaretemo', 'はなれても', 'meskipun berpisah', 'even if you leave', '離れても'),
        F('wasuremasen', 'わすれません', 'tidak akan lupa', 'will not forget', '忘れません'),
        W('koutsuu', 'こうつう', 'transportasi', 'transportation', '交通'),
        W('ninjou', 'にんじょう', 'kehangatan hati', 'human warmth', '人情'),
        W('koseiteki', 'こせいてき', 'unik, khas', 'unique', '個性的'),
        F('kimeta', 'きめた', 'memutuskan (lampau)', 'decided', '決めた'),
        W('saigo', 'さいご', 'akhir', 'the end', '最後'),
        W('yaru-v', 'やる', 'melakukan', 'to do'),
        W('wakare', 'わかれ', 'perpisahan', 'parting, farewell', '別れ'),
        W('deai', 'であい', 'pertemuan', 'encounter', '出会い'),
        W('saikai', 'さいかい', 'bertemu kembali, reuni', 'reunion', '再会'),
        W('manzoku', 'まんぞく', 'puas, kepuasan', 'satisfaction', '満足'),
        W('antei', 'あんてい', 'stabil, kestabilan', 'stability', '安定'),
        W('kachi', 'かち', 'nilai, bobot', 'value, worth', '価値'),
        W('jikkou', 'じっこう', 'pelaksanaan, eksekusi', 'execution, carrying out', '実行'),
        W('jitsugen', 'じつげん', 'perwujudan, realisasi', 'realization', '実現'),
        W('shinpo', 'しんぽ', 'kemajuan', 'progress', '進歩'),
    ], kanji)
    s.pat('tatoe-temo', 'たとえ〜ても',
          ('Pakai たとえ〜ても untuk "sekalipun", keadaan yang tidak mengubah tekad.', 'Use たとえ〜ても for "even if", a case that will not change your mind.'),
          ('Pakai たとえ di awal dan bentuk ても di tengah untuk arti "sekalipun"', 'Put たとえ first and the ても form after it to mean "even if"'),
          ('Sekalipun', 'Even if'),
          ['tatoe', 'hanaretemo', 'wasuremasen', 'wakare', 'deai', 'saikai'], [
              ('{tatoe}{osaka}を{hanaretemo}、{wasuremasen}', 'Sekalipun meninggalkan Osaka, saya tidak akan lupa.', 'Even if I leave Osaka, I will not forget it.'),
              ('{tatoe}{rain}が{rain-temo}、{festival}に{go-masu}', 'Sekalipun hujan, saya pergi ke festival.', 'Even if it rains, I will go to the festival.'),
              ('{tatoe}{difficult-temo}、{tsuzukeru-v}つもりです', 'Sekalipun sulit, saya berniat terus.', 'Even if it is hard, I intend to keep going.'),
              ('{tatoe}{tired-temo}、{every-day}{benkyou}します', 'Sekalipun capek, saya belajar setiap hari.', 'Even if I am tired, I study every day.'),
              ('{tatoe}{expensive-temo}、{this-n}{bag}が{want-thing}です', 'Sekalipun mahal, saya mau tas ini.', 'Even if it is expensive, I want this bag.'),
          ])
    s.pat('ueni', '〜うえに',
          ('Pakai 〜うえに untuk menambah hal yang searah, "ditambah lagi".', 'Use 〜うえに to add something in the same direction, "on top of that".'),
          ('Pakai うえに sesudah kata sifat atau kata kerja untuk arti "ditambah lagi"', 'Use うえに after an adjective or verb to mean "on top of"'),
          ('Ditambah lagi', 'On top of that'),
          ['koutsuu', 'ninjou', 'koseiteki', 'manzoku', 'antei', 'kachi'], [
              ('{osaka}は{koutsuu}が{convenient}なうえに、{food}が{cheap}です', 'Transportasi Osaka praktis, ditambah lagi makanannya murah.', 'Osaka has convenient transport, and on top of that, cheap food.'),
              ('{this-n}{town}の{person}は{kind-na}なうえに、{interesting}です', 'Orang di kota ini baik hati, ditambah lagi lucu.', 'People in this town are kind, and funny on top of that.'),
              ('{osaka}は{ninjou}があるうえに、{lively}です', 'Osaka penuh kehangatan hati, ditambah lagi ramai.', 'Osaka has human warmth, and it is lively on top of that.'),
              ('{osakajin}は{bright-a}うえに、{koseiteki}です', 'Orang Osaka ceria, ditambah lagi unik.', 'Osaka locals are cheerful, and unique on top of that.'),
              ('{this-n}{apartment}は{wide-a}うえに、{yachin}が{cheap}です', 'Apartemen ini luas, ditambah lagi sewanya murah.', 'This apartment is spacious, and the rent is cheap on top of that.'),
          ])
    s.pat('karaniwa', 'V(た)からには',
          ('Pakai 〜からには untuk tekad, "karena sudah ..., maka harus ...".', 'Use 〜からには for resolve, "now that ..., I must ...".'),
          ('Pakai からには sesudah bentuk た untuk arti "karena sudah"', 'Use からには after the た form to mean "now that"'),
          ('Karena sudah', 'Now that'),
          ['kimeta', 'saigo', 'yaru-v', 'jikkou', 'jitsugen', 'shinpo'], [
              ('{osaka}に{kita-plain}からには、{surely}{takoyaki}を{eat-masu}', 'Karena sudah datang ke Osaka, saya pasti makan takoyaki.', 'Now that I have come to Osaka, I will definitely eat takoyaki.'),
              ('{yakusokushita}からには、{keep-rule}べきです', 'Karena sudah berjanji, seharusnya ditepati.', 'Now that you have promised, you should keep it.'),
              ('{kimeta}からには、{saigo}まで{yaru-v}つもりです', 'Karena sudah memutuskan, saya mau lakukan sampai akhir.', 'Now that I have decided, I intend to see it through.'),
              ('{japan}に{kita-plain}からには、{japanese-lang}を{benkyou}します', 'Karena sudah datang ke Jepang, saya belajar bahasa Jepang.', 'Now that I have come to Japan, I will study Japanese.'),
              ('{kimeta}からには、{saigo}まで{effort-masu}', 'Karena sudah memutuskan, saya berjuang sampai akhir.', 'Now that I have decided, I will give it my all to the end.'),
          ])
    return s.build()
