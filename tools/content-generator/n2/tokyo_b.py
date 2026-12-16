"""Tokyo (N2) Paw sumber 9–16: kampus & riset, sastra, keseharian, etika, logika, zaman, tekad, kelulusan."""
from n4.common import n4_word as W
from n2.tokyo_a import _src


def s9(kanji):
    s = _src(9, ('Kampus & Riset Tokyo', 'Tokyo Campus & Research'), [
        W('kougi', 'こうぎ', 'kuliah', 'lecture', '講義'),
        W('kasetsu', 'かせつ', 'hipotesis', 'hypothesis', '仮説'),
        W('kenshou', 'けんしょう', 'verifikasi', 'verification', '検証'),
        W('bunseki', 'ぶんせき', 'analisis', 'analysis', '分析'),
        W('souzou', 'そうぞう', 'imajinasi', 'imagination', '想像'),
        W('kousatsu', 'こうさつ', 'kajian mendalam', 'consideration, study', '考察'),
        W('ronbun', 'ろんぶん', 'skripsi, makalah', 'thesis, paper', '論文'),
        W('jikken', 'じっけん', 'eksperimen', 'experiment', '実験'),
        W('kenkyuushitsu', 'けんきゅうしつ', 'ruang riset', 'research lab', '研究室'),
        W('gakkai', 'がっかい', 'konferensi ilmiah', 'academic society', '学会'),
        W('riron', 'りろん', 'teori', 'theory', '理論'),
    ], kanji)
    s.pat('to-iu-wake-da', '〜というわけだ',
          ('Pakai 〜というわけだ untuk menyimpulkan: "jadi intinya / artinya memang begitu".',
           'Use 〜というわけだ to conclude: "so that means / in other words".'),
          ('Pakai というわけだ sesudah bentuk biasa untuk arti "jadi artinya …"',
           'Use というわけだ after a plain clause to mean "so that means …"'),
          ('Jadi intinya', 'So that means'),
          ['kougi', 'kasetsu', 'gakkai', 'riron'], [
              ('{university}の{kougi}が{owatta}ので、{tomorrow}は{day-off}というわけです', 'Karena kuliah universitas usai, berarti besok libur.', 'University lectures ended, so tomorrow is a day off.'),
              ('{kasetsu}を{shirabeta}ので、{gen-in}が{understand-v}というわけです', 'Karena hipotesis dicek, artinya penyebabnya jadi paham.', 'Checking the hypothesis means we understand the cause.'),
              ('{gakkai}で{happyou}したので、{riron}が{famous}になったというわけです', 'Karena presentasi di konferensi, jadi teorinya terkenal.', 'Presenting at the conference means the theory got famous.'),
              ('{kasetsu}が{good}ので、{riron}が{seikou}したというわけです', 'Karena hipotesisnya bagus, artinya teorinya pun berhasil.', 'Since the hypothesis was good, the theory succeeded.'),
              ('{kyouju}の{kougi}を{every-day}{kiita}ので、{goukaku}したというわけです', 'Karena ikut kuliah profesor tiap hari, jadi intinya lulus.', 'Listening to lectures daily means you passed the exam.'),
          ])
    s.pat('to-iu-wake-dewa-nai', '〜というわけではない',
          ('Pakai 〜というわけではない untuk meluruskan anggapan: "bukan berarti selalu begitu".',
           'Use 〜というわけではない to clarify: "it does not necessarily mean that …".'),
          ('Pakai というわけではない sesudah bentuk biasa untuk arti "bukan berarti …"',
           'Use というわけではない after a plain clause to mean "it does not mean …"'),
          ('Bukan berarti', 'Not necessarily'),
          ['kenshou', 'bunseki', 'jikken'], [
              ('{jikken}が{seikou}したからといって、{riron}が{kansei}というわけではありません', 'Meski eksperimen berhasil, bukan berarti teorinya tuntas.', 'Even if the experiment worked, the theory is not done.'),
              ('{kougi}が{difficult-a}からといって、{wakaranai}というわけではありません', 'Meskipun kuliahnya sulit, bukan berarti tidak bisa paham.', 'Just because the lecture is hard does not mean I fail.'),
              ('{bunseki}が{owatta}からといって、{kenshou}がいらないというわけではありません', 'Meski analisis selesai, bukan berarti tak perlu verifikasi.', 'Finishing analysis does not mean no verification is needed.'),
              ('{kasetsu}が{shippai}したからといって、{doryoku}が{bad}というわけではありません', 'Meski hipotesis gagal, bukan berarti usahanya buruk.', 'A failed hypothesis does not mean the effort was bad.'),
              ('{jikken}と{kenshou}が{long}からといって、{boring}というわけではありません', 'Meski eksperimen dan verifikasi lama, bukan berarti bosan.', 'Long tests and checks do not mean the work is boring.'),
          ])
    s.pat('wake-mo-naku', '〜わけもなく',
          ('Pakai 〜わけもなく untuk perasaan atau tindakan yang muncul tiba-tiba tanpa alasan jelas.',
           'Use 〜わけもなく for a feeling or action that happens for no clear reason at all.'),
          ('Pakai わけもなく sebelum kata kerja atau sifat untuk arti "tanpa alasan jelas …"',
           'Use わけもなく before a verb or adjective to mean "for no clear reason …"'),
          ('Tanpa alasan jelas', 'For no clear reason'),
          ['souzou', 'kousatsu', 'ronbun', 'kenkyuushitsu'], [
              ('{old}{kioku}を{souzou}して、わけもなく{worry-n}に{naru-mashita}', 'Membayangkan ingatan lama, tanpa alasan jelas aku cemas.', 'Imagining old memories, I grew anxious for no reason.'),
              ('{gakkai}の{front}で、わけもなく{kokoro}が{worry-n}に{naru-masu}', 'Menjelang konferensi, hatiku cemas tanpa alasan jelas.', 'Before the conference, my heart worries for no reason.'),
              ('{kenkyuushitsu}で{ronbun}を{write-v}のが、わけもなく{fun-a}です', 'Menulis makalah di ruang riset terasa seru tanpa alasan.', 'Writing papers in the lab feels fun for no clear reason.'),
              ('{kousatsu}と{souzou}を{kangaeru-v}と、わけもなく{ureshii}です', 'Memikirkan kajian dan imajinasi, aku senang tanpa alasan.', 'Thinking of study and imagination, I feel glad for no reason.'),
              ('{kyouju}はわけもなく{kougi}を{rest-v}ような{person}ではありません', 'Profesor bukan orang yang libur kuliah tanpa alasan jelas.', 'The professor would not skip a lecture without reason.'),
          ])
    return s.build()


def s10(kanji):
    s = _src(10, ('Sastra & Apresiasi Seni', 'Literature & Art Appreciation'), [
        W('zuihitsu', 'ずいひつ', 'esai sastra', 'essay', '随筆'),
        W('gikyoku', 'ぎきょく', 'naskah drama', 'play, drama script', '戯曲'),
        W('kanshou', 'かんしょう', 'apresiasi seni', 'appreciation', '鑑賞'),
        W('roudoku', 'ろうどく', 'pembacaan nyaring', 'reading aloud', '朗読'),
        W('honyaku', 'ほんやく', 'terjemahan', 'translation', '翻訳'),
        W('shuppan', 'しゅっぱん', 'penerbitan', 'publishing', '出版'),
        W('bungaku', 'ぶんがく', 'sastra', 'literature', '文学'),
        W('sakka', 'さっか', 'penulis, pengarang', 'author, writer', '作家'),
        W('shishuu', 'ししゅう', 'antologi puisi', 'poetry collection', '詩集'),
        W('monogatari', 'ものがたり', 'kisah cerita', 'tale, story', '物語'),
        W('hyougen', 'ひょうげん', 'ungkapan, ekspresi', 'expression', '表現'),
    ], kanji)
    s.pat('gatai', 'V(ます)がたい',
          ('Pakai V(ます)がたい untuk hal yang sangat sulit dilakukan secara batin, logika, atau perasaan.',
           'Use V(ます)がたい for something very hard to do psychologically, logically, or emotionally.'),
          ('Pakai がたい sesudah pangkal ます untuk arti "sulit untuk … (batin)"',
           'Use がたい after ます-stem to mean "hard to … (emotionally/mentally)"'),
          ('Sulit diterima', 'Hard to (mentally)'),
          ['zuihitsu', 'gikyoku', 'bungaku', 'sakka'], [
              ('{meishou}の{sakuhin}は{word-n}で{setsumei}しがたい{subarashii}ものです', 'Karya maestro adalah hal indah yang sulit dijelaskan kata.', 'The master work is something wonderful beyond words.'),
              ('この{sakka}の{zuihitsu}は{souzou}しがたい{miryoku}が{aru-masu}', 'Esai penulis ini punya pesona yang sulit dibayangkan.', 'This author essay has charm that is hard to imagine.'),
              ('{famous}な{gikyoku}の{bungaku}は{rikai}しがたいところも{aru-masu}', 'Sastra naskah drama terkenal itu punya bagian sulit dipahami.', 'Famous drama literature has parts hard to comprehend.'),
              ('{sakka}の{zuihitsu}の{kioku}は、{long}{hours-time}わすれがたいです', 'Ingatan akan esai penulis itu sulit dilupakan lama.', 'Memories of that author essay are hard to forget.'),
              ('この{gikyoku}の{kekka}は、{honmono}とはしんじがたいです', 'Akhir naskah drama ini terasa sulit dipercaya nyata.', 'The ending of this play is really hard to believe.'),
          ])
    s.pat('kirenai', 'V(ます)きれない',
          ('Pakai V(ます)きれない saat jumlahnya terlalu banyak sehingga tidak sanggup diselesaikan semuanya.',
           'Use V(ます)きれない when there is too much to finish doing completely.'),
          ('Pakai きれない sesudah pangkal ます untuk arti "tak sanggup … semuanya"',
           'Use きれない after ます-stem to mean "unable to finish all of …"'),
          ('Tak sanggup selesai', 'Unable to finish all'),
          ['kanshou', 'roudoku', 'shishuu'], [
              ('{library}の{bungaku}の{book}は、{all-n}よみきれません', 'Buku sastra di perpustakaan tak mungkin habis dibaca semua.', 'I cannot finish reading all the library literature books.'),
              ('{bijutsukan}の{sakuhin}が{many-a}ので、{one-day}では{kanshou}しきれません', 'Karya di museum terlalu banyak, tak habis diapresiasi sehari.', 'Museum works are so many I cannot view them in a day.'),
              ('{shishuu}が{many-a}ので、{today}じゅうに{roudoku}しきれません', 'Antologi puisinya banyak, tak habis kubaca nyaring hari ini.', 'There are too many poems to read aloud all today.'),
              ('{gikyoku}の{shiryou}が{many-a}ので、{bunseki}しきれません', 'Bahan naskah dramanya terlalu banyak untuk dianalisis semua.', 'There is too much play material to analyze it all.'),
              ('{shishuu}の{zuihitsu}が{many-a}ので、{kanshou}しきれません', 'Esai di antologi itu terlalu banyak untuk dinikmati semua.', 'There are too many essays in the book to enjoy all.'),
          ])
    s.pat('ge', '〜げ',
          ('Pakai 〜げ sesudah kata sifat perasaan untuk menggambarkan kesan luar: "tampak …".',
           'Use 〜げ after a feeling adjective to describe an outward impression: "looking …".'),
          ('Pakai げ sesudah kata sifat/benda untuk arti "tampak …"',
           'Use げ after an adjective stem to mean "seeming / looking …"'),
          ('Tampak berkesan', 'Looking / seeming'),
          ['honyaku', 'shuppan', 'monogatari', 'hyougen'], [
              ('{monogatari}を{roudoku}する{child}は、とてもたのしげです', 'Anak yang membacakan kisah itu tampak sangat gembira.', 'The child reading the story aloud looks very happy.'),
              ('{shuppan}が{okuremashita}ので、{kare}は{zannen}げな{koe}でした', 'Karena penerbitan tertunda, suaranya tampak penuh sesal.', 'Since publishing was late, his voice sounded regretful.'),
              ('{sakka}は{worry-n}げな{face}で、{honyaku}の{hyougen}を{watch-masu}', 'Penulis melihat ungkapan terjemahan dengan wajah tampak cemas.', 'The author checks the translation looking worried.'),
              ('{meaning-n}ありげな{hyougen}は、{honyaku}がとても{difficult-a}です', 'Ungkapan yang tampak penuh makna sangat sulit diterjemahkan.', 'Meaningful-looking expressions are very hard to translate.'),
              ('{shuppan}された{monogatari}を{read-te}、{kare}はうれしげでした', 'Membaca kisah yang terbit, ia tampak amat senang.', 'Reading the published tale, he looked truly delighted.'),
          ])
    return s.build()


def s11(kanji):
    s = _src(11, ('Keseharian & Rumah Tangga', 'Daily Life & Household'), [
        W('sentakumono', 'せんたくもの', 'cucian, jemuran', 'laundry', '洗濯物'),
        W('ikuji', 'いくじ', 'pengasuhan anak', 'childcare', '育児'),
        W('kaigo', 'かいご', 'perawatan lansia', 'nursing care', '介護'),
        W('fukitoru', 'ふきとる', 'mengelap bersih', 'to wipe off', '拭き取る'),
        W('hosu', 'ほす', 'menjemur', 'to air, dry', '干す'),
        W('tatami', 'たたみ', 'tikar tatami', 'tatami mat', '畳'),
        W('taku-rice', 'たく', 'menanak nasi', 'to cook rice', '炊く'),
        W('hokori', 'ほこり', 'debu', 'dust', '埃'),
        W('yogore', 'よごれ', 'noda kotoran', 'stain, dirt', '汚れ'),
        W('zoukin', 'ぞうきん', 'kain lap', 'cleaning rag', '雑巾'),
        W('nichijou', 'にちじょう', 'keseharian', 'everyday life', '日常'),
    ], kanji)
    s.pat('mamire', 'Nまみれ',
          ('Pakai Nまみれ untuk benda atau orang yang sekujur permukaannya penuh berlumuran N.',
           'Use Nまみれ when a person or surface is completely covered in messy substance N.'),
          ('Pakai まみれ sesudah kata benda kotoran/cairan untuk arti "berlumuran …"',
           'Use まみれ after dirt/liquid noun to mean "covered in …"'),
          ('Berlumuran', 'Covered in'),
          ['sentakumono', 'fukitoru', 'yogore', 'zoukin'], [
              ('{child}が{doro}まみれで{park}から{return-masu}', 'Anak pulang dari taman dalam keadaan berlumuran lumpur.', 'The child comes home from the park covered in mud.'),
              ('{doro}まみれの{shoes}と{sentakumono}を{araimasu}', 'Saya mencuci sepatu dan cucian yang berlumuran lumpur.', 'I wash the mud-covered shoes and laundry.'),
              ('{yogore}まみれの{room}を{zoukin}で{fukitoru}つもりです', 'Saya berniat mengelap bersih kamar penuh noda pakai kain lap.', 'I intend to wipe the stain-covered room with a rag.'),
              ('{ase}まみれの{clothes}が{many-a}ので、{sentakumono}が{fuemashita}', 'Baju penuh keringat banyak, jadi cucian bertambah.', 'Sweat-soaked clothes piled up, so laundry increased.'),
              ('{zoukin}で{yogore}まみれの{window}を{fukitoru}のは{tough-na}です', 'Mengelap jendela penuh noda dengan kain lap itu berat.', 'Wiping a dirt-covered window with a rag is hard work.'),
          ])
    s.pat('zukume', 'Nづくめ',
          ('Pakai Nづくめ untuk keadaan yang isinya semuanya serba N tanpa terkecuali.',
           'Use Nづくめ when everything in a situation is entirely N from start to finish.'),
          ('Pakai づくめ sesudah kata benda untuk arti "serba penuh …"',
           'Use づくめ after a noun to mean "all full of / nothing but …"'),
          ('Serba penuh', 'Nothing but / all'),
          ['ikuji', 'kaigo', 'hokori'], [
              ('{today}は{good}ことづくめで、とても{ureshii}です', 'Hari ini serba hal baik, saya merasa sangat senang.', 'Today is full of good things, so I am very happy.'),
              ('{this-week}は{ikuji}と{kaigo}づくめで、とても{busy}です', 'Minggu ini serba urusan asuh anak dan rawat lansia, sibuk sekali.', 'This week is all childcare and nursing care, so busy.'),
              ('{old}{house}は{hokori}づくめで、{katazukeru-v}のが{tough-na}です', 'Rumah tua itu serba penuh debu, membereskannya sangat berat.', 'The old house is full of dust, so tidying up is tough.'),
              ('{kare}は{black-a}{clothes}づくめで、{shibuya}を{walk-masu}', 'Dia berpakaian serba hitam berjalan-jalan di Shibuya.', 'Dressed all in black clothes, he walks around Shibuya.'),
              ('{nabe}の{dinner}は{vegetable}づくめで、{kenkou}に{good}です', 'Makan malam panci nabe serba sayur, bagus buat kesehatan.', 'The hot-pot dinner is all vegetables, great for health.'),
          ])
    s.pat('bakari-da', '〜ばかりだ',
          ('Pakai 〜ばかりだ sesudah kata kerja perubahan untuk tren yang terus berjalan makin parah/jauh.',
           'Use 〜ばかりだ after a change verb for a trend moving steadily in one direction.'),
          ('Pakai ばかりだ sesudah kata kerja kamus untuk arti "terus-menerus … saja"',
           'Use ばかりだ after a dictionary verb to mean "only keeps …-ing"'),
          ('Terus-menerus', 'Only keeps getting'),
          ['hosu', 'tatami', 'taku-rice', 'nichijou'], [
              ('{rain}で{hosu}ことができず、{sentakumono}は{fueru-v}ばかりです', 'Karena hujan tak bisa jemur, cucian terus bertambah saja.', 'Unable to dry in the rain, laundry just keeps piling up.'),
              ('{nichijou}の{kaigo}と{ikuji}で、{hours-time}は{heru-v}ばかりです', 'Dengan rawat lansia dan asuh anak harian, waktu terus berkurang.', 'With daily care and childcare, free time keeps shrinking.'),
              ('{old}{tatami}の{yogore}は、{every-day}{fueru-v}ばかりです', 'Noda di tikar tatami lama terus bertambah setiap hari.', 'Stains on the old tatami mat only keep growing daily.'),
              ('{meal}を{taku-rice}{hours-time}もなく、{work-n}は{fueru-v}ばかりです', 'Tak sempat menanak nasi, pekerjaan terus bertambah saja.', 'With no time to cook rice, work just keeps piling up.'),
              ('{nichijou}の{shigen}は{heru-v}ばかりなので、{setsuden}します', 'Karena sumber daya harian terus berkurang, kami hemat listrik.', 'Daily resources keep dwindling, so we save electricity.'),
          ])
    return s.build()


def s12(kanji):
    s = _src(12, ('Tata Tertib & Etika Kota', 'Civic Order & Public Ethics'), [
        W('kiritsu', 'きりつ', 'disiplin, aturan', 'discipline, order', '規律'),
        W('chitsujo', 'ちつじょ', 'ketertiban umum', 'public order', '秩序'),
        W('doutoku', 'どうとく', 'moral, etika', 'morals, ethics', '道徳'),
        W('shobatsu', 'しょばつ', 'sanksi, hukuman', 'punishment, penalty', '処罰'),
        W('genshu', 'げんしゅ', 'kepatuhan ketat', 'strict observance', '厳守'),
        W('hansei', 'はんせい', 'introspeksi', 'self-reflection', '反省'),
        W('manaa', 'マナー', 'tata krama', 'manners'),
        W('koukyou', 'こうきょう', 'publik, umum', 'public', '公共'),
        W('ihan', 'いはん', 'pelanggaran', 'violation', '違反'),
        W('joushiki', 'じょうしき', 'akal sehat, norma', 'common sense', '常識'),
        W('koudou', 'こうどう', 'tindakan, perilaku', 'action, behavior', '行動'),
    ], kanji)
    s.pat('bekarazu', 'V(kamus)べからず',
          ('Pakai V(kamus)べからず untuk larangan keras dan resmi yang biasa tertulis di papan aturan.',
           'Use dict Vべからず for a strict formal prohibition often seen on notices and signs.'),
          ('Pakai べからず sesudah kata kerja kamus untuk arti "dilarang keras …"',
           'Use べからず after a dictionary verb to mean "must not … (formal ban)"'),
          ('Dilarang keras', 'Strictly forbidden'),
          ['kiritsu', 'chitsujo', 'koukyou', 'ihan'], [
              ('{houtei}で{photo}を{take-photo}べからずと{write-te}あります', 'Tertulis dilarang keras memotret di dalam ruang sidang.', 'It is written that taking photos in court is forbidden.'),
              ('{koukyou}の{park}に{haiki}するべからずと{write-te}あります', 'Tertulis dilarang keras membuang limbah di taman umum.', 'The sign says disposal in the public park is forbidden.'),
              ('{school}の{kiritsu}に{ihan}するべからずという{kisoku}です', 'Peraturannya adalah dilarang keras melanggar disiplin sekolah.', 'The rule states one must not violate school discipline.'),
              ('{koukyou}の{chitsujo}をこわすべからずという{rule-n}です', 'Aturannya adalah dilarang keras merusak ketertiban umum.', 'The rule says never to disrupt public order.'),
              ('{prohibited}の{basho}へ{enter-v}べからずと{write-te}あります', 'Tertulis dilarang keras masuk ke lokasi terlarang.', 'The notice states one must not enter the banned area.'),
          ])
    s.pat('nai-mono-ka', '〜ないものか',
          ('Pakai 〜ないものか / 〜ないものでしょうか untuk harapan tulus yang terasa sulit terwujud.',
           'Use 〜ないものか / 〜ないものでしょうか for an earnest wish that seems hard to achieve.'),
          ('Pakai ないものか sesudah bentuk ない untuk arti "tidak bisakah ya …"',
           'Use ないものか after negative stem to mean "is there no way to …"'),
          ('Tidak bisakah ya', 'If only we could'),
          ['doutoku', 'shobatsu', 'manaa'], [
              ('{koukyou}の{manaa}がもっとよくならないものでしょうか', 'Tidak bisakah ya tata krama publik menjadi lebih baik?', 'Is there no way public manners could become better?'),
              ('{shobatsu}なしで{kiritsu}をまもれないものでしょうか', 'Tidak bisakah ya mematuhi disiplin tanpa sanksi hukuman?', 'Could we not keep discipline without penalties?'),
              ('{minna}が{doutoku}を{keep-rule}ように、ならないものでしょうか', 'Tidak bisakah ya semua orang menjaga etika moral?', 'If only everyone would uphold morals and ethics.'),
              ('{ihan}がへって、{chitsujo}が{safe-na}にならないものでしょうか', 'Tidak bisakah ya pelanggaran berkurang dan ketertiban aman?', 'Could violations not drop so public order stays safe?'),
              ('{shobatsu}より{mazu}{soudan}できないものでしょうか', 'Tidak bisakah ya berdiskusi dulu sebelum dihukum?', 'Could we not consult first rather than give penalties?'),
          ])
    s.pat('mono-dewa-nai', '〜ものではない',
          ('Pakai 〜ものではない untuk nasihat umum atau norma moral: "tidak sepantasnya melakukan …".',
           'Use 〜ものではない for general advice or moral norms: "one should not …".'),
          ('Pakai ものではない sesudah kata kerja kamus untuk arti "tidak sepantasnya …"',
           'Use ものではない after a dictionary verb to mean "one ought not to …"'),
          ('Tidak sepantasnya', 'One should not'),
          ['genshu', 'hansei', 'joushiki', 'koudou'], [
              ('{koukyou}の{basho}で{manaa}に{ihan}するものではありません', 'Di tempat umum tidak sepantasnya melanggar tata krama.', 'One should not break manners in a public place.'),
              ('{joushiki}のない{koudou}を{do-v}ものではありません', 'Tidak sepantasnya melakukan tindakan tanpa akal sehat.', 'One ought not to act without common sense.'),
              ('{hansei}せずに{uso}を{say-v}ものではありません', 'Tidak sepantasnya berbohong tanpa mau berintrospeksi.', 'One ought not to tell lies without self-reflection.'),
              ('{doutoku}や{genshu}の{kisoku}を{forget-v}ものではありません', 'Tidak sepantasnya melupakan moral dan aturan ketat.', 'One should not forget ethics and strict rules.'),
              ('{person}の{shippai}を{hihan}するものではありません', 'Tidak sepantasnya mengkritik kegagalan orang lain.', 'One should not criticize other people failures.'),
          ])
    return s.build()


def s13(kanji):
    s = _src(13, ('Logika, Debat & Opini Kritis', 'Logic, Debate & Critical Claims'), [
        W('mujun', 'むじゅん', 'kontradiksi', 'contradiction', '矛盾'),
        W('konkyo', 'こんきょ', 'dasar argumen', 'basis, grounds', '根拠'),
        W('henken', 'へんけん', 'prasangka', 'prejudice, bias', '偏見'),
        W('surudoi', 'するどい', 'tajam', 'sharp, keen', '鋭い'),
        W('nibui', 'にぶい', 'tumpul, lamban', 'dull, slow', '鈍い'),
        W('odayaka', 'おだやか', 'tenang, damai', 'calm, mild', '穏やか'),
        W('shuchou', 'しゅちょう', 'argumen, pernyataan', 'claim, assertion', '主張'),
        W('shiten', 'してん', 'sudut pandang', 'viewpoint', '視点'),
        W('ronri', 'ろんり', 'logika', 'logic', '論理'),
        W('joushou', 'じょうしょう', 'kenaikan', 'rise, increase', '上昇'),
        W('kakujitsu', 'かくじつ', 'pasti, terjamin', 'certain, reliable', '確実'),
    ], kanji)
    s.pat('to-mo-kagiranai', '〜ともかぎらない',
          ('Pakai 〜ともかぎらない untuk menyatakan keraguan kritis: "belum tentu selalu begitu".',
           'Use 〜ともかぎらない to express critical caution: "not necessarily always so".'),
          ('Pakai ともかぎらない sesudah bentuk biasa untuk arti "belum tentu selalu …"',
           'Use ともかぎらない after a plain clause to mean "is not necessarily …"'),
          ('Belum tentu selalu', 'Not necessarily'),
          ['mujun', 'konkyo', 'shuchou', 'ronri'], [
              ('{konkyo}のない{shuchou}が{always}{good}ともかぎりません', 'Argumen tanpa dasar belum tentu selalu benar.', 'A claim without basis is not necessarily right.'),
              ('{expensive}ものが{always}{honmono}だともかぎりません', 'Barang mahal belum tentu selalu barang asli.', 'Expensive items are not always the real thing.'),
              ('{ronri}が{mujun}していないともかぎりません', 'Belum tentu logikanya bebas dari kontradiksi.', 'It is not certain the logic has no contradiction.'),
              ('{famous}な{sakka}の{book}が{interesting}ともかぎりません', 'Buku penulis terkenal belum tentu selalu menarik.', 'A famous author book is not always interesting.'),
              ('{shuchou}の{konkyo}が{all-n}{jijitsu}だともかぎりません', 'Dasar argumen itu belum tentu semuanya fakta.', 'The grounds of the claim are not all fact.'),
          ])
    s.pat('nai-tomo-kagiranai', '〜ないともかぎらない',
          ('Pakai 〜ないともかぎらない untuk kemungkinan yang tak bisa ditutup: "bukan tidak mungkin …".',
           'Use 〜ないともかぎらない for a real possibility that cannot be ruled out: "might well …".'),
          ('Pakai ないともかぎらない sesudah bentuk ない untuk arti "bukan tidak mungkin …"',
           'Use ないともかぎらない after negative stem to mean "it is not impossible that …"'),
          ('Bukan tidak mungkin', 'Might possibly'),
          ['henken', 'surudoi', 'shiten'], [
              ('{kasetsu}に{mujun}がでないともかぎりません', 'Bukan tidak mungkin muncul kontradiksi di hipotesis.', 'A contradiction might well appear in the hypothesis.'),
              ('{henken}が{ookina}{mondai}をおこさないともかぎりません', 'Bukan tidak mungkin prasangka memicu masalah besar.', 'Prejudice might well cause a big problem.'),
              ('{price-n}が{tomorrow}からあがらないともかぎりません', 'Bukan tidak mungkin harga naik mulai besok.', 'Prices might possibly rise starting tomorrow.'),
              ('{surudoi}{shiten}でも{shippai}しないともかぎりません', 'Meski sudut pandangnya tajam, bukan tak mungkin gagal.', 'Even a keen viewpoint might still fail.'),
              ('{tenki}がかわって{rain}がふらないともかぎりません', 'Cuaca bisa berubah, bukan tidak mungkin turun hujan.', 'Weather shifts, so rain might possibly fall.'),
          ])
    s.pat('ni-kosu-koto-wa-nai', '〜にこしたことはない',
          ('Pakai 〜にこしたことはない untuk saran bijak: "paling aman / tidak ada yang lebih baik dari …".',
           'Use 〜にこしたことはない for wise advice: "nothing is better or safer than …".'),
          ('Pakai にこしたことはない sesudah bentuk biasa untuk arti "paling bagus memang …"',
           'Use にこしたことはない after a plain clause to mean "nothing beats / best to …"'),
          ('Paling bagus memang', 'Nothing better than'),
          ['nibui', 'odayaka', 'joushou', 'kakujitsu'], [
              ('{shuchou}の{konkyo}は{kakujitsu}であるにこしたことはありません', 'Dasar argumen paling bagus memang yang pasti terjamin.', 'Nothing is better than reliable grounds for a claim.'),
              ('{kokoro}は{always}{odayaka}であるにこしたことはありません', 'Hati paling bagus memang selalu tenang dan damai.', 'Nothing is better than keeping a calm mind always.'),
              ('{joushou}の{prep-n}は{hayai-early}にこしたことはありません', 'Persiapan menghadapi kenaikan paling baik sejak awal.', 'Preparing for a rise is best done early.'),
              ('{shiten}は{nibui}より{surudoi}にこしたことはありません', 'Sudut pandang jelas paling bagus tajam daripada lamban.', 'A sharp viewpoint is far better than a dull one.'),
              ('{kakujitsu}に{jijitsu}を{shiraberu-v}にこしたことはありません', 'Paling aman memang memeriksa fakta dengan pasti.', 'Nothing beats checking the facts reliably.'),
          ])
    return s.build()


def s14(kanji):
    s = _src(14, ('Zaman, Pembaruan & Arsitektur', 'Eras, Renewal & Architecture'), [
        W('kakushin', 'かくしん', 'inovasi, pembaruan', 'innovation, reform', '革新'),
        W('hiyaku', 'ひやく', 'lompatan besar', 'leap, rapid progress', '飛躍'),
        W('teitai', 'ていたい', 'stagnasi', 'stagnation', '停滞'),
        W('suitai', 'すいたい', 'kemunduran', 'decline', '衰退'),
        W('fukkou', 'ふっこう', 'kebangkitan, pemulihan', 'revival, reconstruction', '復興'),
        W('kenchiku', 'けんちく', 'arsitektur', 'architecture', '建築'),
        W('gendai', 'げんだい', 'masa kini, modern', 'modern times', '現代'),
        W('hatten', 'はってん', 'perkembangan', 'development, growth', '発展'),
        W('saiken', 'さいけん', 'pembangunan ulang', 'rebuilding', '再建'),
        W('toshin', 'としん', 'pusat kota', 'city center', '都心'),
        W('henkaku', 'へんかく', 'transformasi besar', 'transformation', '変革'),
    ], kanji)
    s.pat('tokoro-wo', '〜ところを',
          ('Pakai 〜ところを untuk "padahal sedang dalam keadaan …" (sering untuk minta maaf/terima kasih).',
           'Use 〜ところを for "right when in the middle of …" (often apologizing or thanking).'),
          ('Pakai ところを sesudah keadaan/sedang untuk arti "padahal sedang …"',
           'Use ところを after a state/ongoing clause to mean "while right in the middle of …"'),
          ('Padahal sedang', 'While in the middle of'),
          ['kakushin', 'hiyaku', 'gendai', 'henkaku'], [
              ('お{busy}ところを、{marunouchi}まで{come-te}くださり{thanks-past}', 'Padahal sedang sibuk, terima kasih datang ke Marunouchi.', 'Thank you for coming to Marunouchi while so busy.'),
              ('{gendai}の{kakushin}をしらべているところを、{teacher}にたすけてもらいました', 'Tepat saat meneliti inovasi modern, saya dibantu guru.', 'While researching modern innovation, the teacher helped me.'),
              ('{hiyaku}の{keikaku}を{write-te}いるところを、{boss}にみられました', 'Tepat saat menulis rencana lompatan besar, bos melihatnya.', 'While writing the big leap plan, the boss saw it.'),
              ('{henkaku}の{ronbun}を{read-te}いるところを、{contact-n}して{sorry}', 'Maaf menghubungi tepat saat Anda sedang membaca makalah.', 'Sorry to call right while you are reading the paper.'),
              ('やすんでいるところを、{kakushin}の{story-n}をして{sorry}', 'Maaf mengajak bicara soal inovasi padahal sedang istirahat.', 'Sorry to talk about reform while you are resting.'),
          ])
    s.pat('tokoro-e', '〜ところへ',
          ('Pakai 〜ところへ saat sedang atau tepat akan melakukan sesuatu, lalu mendadak hal lain datang.',
           'Use 〜ところへ when right as you are doing or about to do something, someone/something arrives.'),
          ('Pakai ところへ sesudah kata kerja untuk arti "tepat saat …, tiba-tiba datang"',
           'Use ところへ after a verb to mean "just as …, something arrived"'),
          ('Tepat saat datang', 'Just as … arrived'),
          ['teitai', 'suitai', 'hatten'], [
              ('{shinjuku}へ{leave-v}ところへ、{rain}が{furidashimashita}', 'Tepat saat mau berangkat ke Shinjuku, hujan tiba-tiba turun.', 'Just as I was leaving for Shinjuku, it began to rain.'),
              ('{teitai}を{worry-n}しているところへ、{hatten}の{news-n}が{todokimashita}', 'Tepat saat mencemaskan stagnasi, kabar perkembangan tiba.', 'Just as we worried over stagnation, growth news arrived.'),
              ('{suitai}の{gen-in}を{soudan}しているところへ、{boss}が{come-mashita}', 'Tepat saat membahas sebab kemunduran, direktur datang.', 'Just as we discussed the decline, the president arrived.'),
              ('{hatten}の{keikaku}が{owatta}ところへ、{new}{henkaku}の{contact-n}が{come-mashita}', 'Tepat saat rencana selesai, datang kabar transformasi baru.', 'Just as the growth plan finished, reform news came.'),
              ('{teitai}の{shiryou}を{watch-te}いるところへ、{friend}が{come-mashita}', 'Tepat saat melihat bahan stagnasi, teman datang.', 'Just as I checked stagnation data, a friend arrived.'),
          ])
    s.pat('tokoro-de', 'Vたところで',
          ('Pakai Vたところで untuk bilang "kalaupun sudah V, tetap percuma / hasilnya tidak berubah".',
           'Use Vたところで to say "even if you do V, it is useless / nothing will change".'),
          ('Pakai ところで sesudah bentuk た untuk arti "kalaupun sudah …, tetap percuma"',
           'Use ところで after た-form to mean "even if one did …, it is no use"'),
          ('Kalaupun, tetap percuma', 'Even if, no use'),
          ['fukkou', 'kenchiku', 'saiken', 'toshin'], [
              ('{now-t}から{worry-n}したところで、{kekka}はかわりません', 'Kalaupun cemas dari sekarang, hasilnya tidak akan berubah.', 'Even if you worry now, the result will not change.'),
              ('{teitai}を{hihan}したところで、{fukkou}ははじまりません', 'Kalaupun mengkritik stagnasi, kebangkitan tidak akan mulai.', 'Even if you criticize stagnation, revival will not start.'),
              ('{toshin}の{kenchiku}をまったところで、{hiyaku}は{cannot-masen}', 'Kalaupun menunggu arsitektur pusat kota, lompatan tak terjadi.', 'Even if we wait for downtown buildings, no leap happens.'),
              ('{saiken}をいそいだところで、{good}{kenchiku}は{cannot-masen}', 'Kalaupun buru-buru membangun ulang, arsitektur bagus tak jadi.', 'Even if we rush rebuilding, fine architecture will not happen.'),
              ('{suitai}を{hansei}したところで、{old}{jidai}にはもどりません', 'Kalaupun merenungi kemunduran, zaman lama tak kembali.', 'Even if we reflect on decline, old eras will not return.'),
          ])
    return s.build()


def s15(kanji):
    s = _src(15, ('Tekad, Bimbingan & Pencapaian', 'Resolve, Guidance & Achievement'), [
        W('shibou', 'しぼう', 'pilihan cita-cita', 'wish, aspiration', '志望'),
        W('nintai', 'にんたい', 'kesabaran', 'endurance, patience', '忍耐'),
        W('eiyo', 'えいよ', 'kehormatan', 'honor, glory', '栄誉'),
        W('kokufuku', 'こくふく', 'mengatasi kesulitan', 'overcoming', '克服'),
        W('shidou', 'しどう', 'bimbingan', 'guidance, coaching', '指導'),
        W('kakugo', 'かくご', 'kesiapan tekad', 'determination, readiness', '覚悟'),
        W('shinnen', 'しんねん', 'keyakinan teguh', 'conviction, belief', '信念'),
        W('shiren', 'しれん', 'cobaan hidup', 'ordeal, trial', '試練'),
        W('seika', 'せいか', 'buah hasil', 'fruit, outcome', '成果'),
        W('jitsuryoku', 'じつりょく', 'kemampuan nyata', 'true ability', '実力'),
        W('shinkoku', 'しんこく', 'serius, gawat', 'serious, grave', '深刻'),
    ], kanji)
    s.pat('koto-nashi-ni', '〜ことなしに',
          ('Pakai 〜ことなしに untuk menegaskan bahwa tanpa melewati proses V, hasil tertentu takkan tercapai.',
           'Use 〜ことなしに to emphasize that without going through V, a goal cannot be reached.'),
          ('Pakai ことなしに sesudah kata kerja kamus untuk arti "tanpa melalui …"',
           'Use ことなしに after a dictionary verb to mean "without doing …"'),
          ('Tanpa melalui', 'Without doing'),
          ['shibou', 'nintai', 'kakugo', 'shiren'], [
              ('{nintai}することなしに、{ookina}{seikou}は{cannot-masen}', 'Tanpa bersabar, keberhasilan besar tidak dapat diraih.', 'Without showing patience, great success is impossible.'),
              ('{shiren}をこえることなしに、{good}{kekka}はえられません', 'Tanpa melewati cobaan, hasil yang baik takkan diperoleh.', 'Without overcoming ordeals, good results cannot be won.'),
              ('{kakugo}することなしに、{difficult-a}{shiren}はこえられません', 'Tanpa kesiapan tekad, cobaan sulit tak bisa dilewati.', 'Without determination, hard ordeals cannot be crossed.'),
              ('{kunren}することなしに、{shibou}の{exam-n}には{goukaku}できません', 'Tanpa pelatihan, ujian cita-cita tak bisa dilalui.', 'Without training, you cannot pass your target exam.'),
              ('{doryoku}することなしに、{nouryoku}はあがりません', 'Tanpa berusaha keras, kemampuan takkan meningkat.', 'Without hard effort, ability will not rise.'),
          ])
    s.pat('nomi', 'Nのみ',
          ('Pakai Nのみ untuk batasan tegas dalam ragam resmi atau tulisan: "hanya N semata".',
           'Use Nのみ for a strict limitation in formal speech or writing: "only N".'),
          ('Pakai のみ sesudah kata benda untuk arti "hanya … semata (resmi)"',
           'Use のみ after a noun to mean "only … (formal)"'),
          ('Hanya (resmi)', 'Only (formal)'),
          ['eiyo', 'kokufuku', 'seika'], [
              ('{shibou}の{student}のみ、この{kougi}に{enter-masu}', 'Hanya mahasiswa peminat yang masuk kuliah ini.', 'Only aspiring students may enter this lecture.'),
              ('{ookina}{shiren}は、{nintai}のみでは{kokufuku}できません', 'Cobaan besar tidak bisa diatasi hanya dengan sabar.', 'Great ordeals cannot be overcome by patience alone.'),
              ('{eiyo}のみを{nozomu}のは、{good}ことではありません', 'Menginginkan kehormatan semata bukanlah hal yang baik.', 'Wishing for honor alone is not a good thing.'),
              ('{doryoku}のみが、{seika}の{kakujitsu}な{konkyo}です', 'Hanya usaha keras yang jadi dasar pasti hasil.', 'Effort alone is the sure basis of results.'),
              ('{kakugo}のみを{chikara}にして、{shiren}を{kokufuku}しました', 'Berbekal kesiapan tekad semata, ia mengatasi cobaan.', 'With resolve alone as strength, he overcame the trial.'),
          ])
    s.pat('koso-sure', '〜こそすれ',
          ('Pakai 〜こそすれ untuk menekankan kontras kuat: "memang melakukan A, sama sekali tidak B".',
           'Use 〜こそすれ to stress a sharp contrast: "one may indeed do A, but never B".'),
          ('Pakai こそすれ di klausa pertama lalu sangkalan untuk arti "memang …, takkan …"',
           'Use こそすれ in the first clause then a negative to mean "indeed …, yet never …"'),
          ('Memang …, takkan', 'Indeed …, yet never'),
          ['shidou', 'shinnen', 'jitsuryoku', 'shinkoku'], [
              ('{shiren}に{nintai}しこそすれ、あきらめることはありません', 'Memang bersabar menghadapi cobaan, tapi takkan menyerah.', 'I will endure the ordeal, yet never give up.'),
              ('{shidou}を{kitai}しこそすれ、{hihan}することはありません', 'Saya justru mengharapkan bimbingan, sama sekali tak mengkritik.', 'I welcome guidance indeed, yet never criticize it.'),
              ('{shinkoku}な{mondai}に{kakugo}しこそすれ、{nigeru-v}ことはありません', 'Saya siap bertekad atas masalah serius, takkan lari.', 'I brace for serious issues, yet will never run away.'),
              ('{jitsuryoku}を{kitaeru}ため{shinnen}で{kunren}しこそすれ、{uso}は{iwanai}つもりです', 'Dengan keyakinan saya melatih kemampuan, takkan berbohong.', 'With conviction I train my true ability, never lying.'),
              ('{shinnen}をもち{doryoku}しこそすれ、{rest-v}ことはありません', 'Memegang keyakinan dan terus berusaha, takkan berhenti.', 'Holding conviction I strive on, never stopping.'),
          ])
    return s.build()


def s16(kanji):
    s = _src(16, ('Kelulusan & Langit Bintang Tokyo', 'Graduation & Tokyo Starry Skies'), [
        W('sotsugyou', 'そつぎょう', 'kelulusan', 'graduation', '卒業'),
        W('shuuryou', 'しゅうりょう', 'penuntasan kursus', 'course completion', '修了'),
        W('menkyo', 'めんきょ', 'surat izin, lisensi', 'license', '免許'),
        W('uchuu', 'うちゅう', 'luar angkasa', 'space, universe', '宇宙'),
        W('hoshizora', 'ほしぞら', 'langit berbintang', 'starry sky', '星空'),
        W('shikaku', 'しかく', 'kualifikasi, sertifikasi', 'qualification', '資格'),
        W('tenmondai', 'てんもんだい', 'observatorium', 'observatory', '天文台'),
        W('kibou', 'きぼう', 'harapan cita-cita', 'hope, wish', '希望'),
        W('shakai', 'しゃかい', 'masyarakat', 'society', '社会'),
        W('seikatsu', 'せいかつ', 'kehidupan', 'life, living', '生活'),
        W('katsuyaku', 'かつやく', 'kiprah, berperan aktif', 'active role', '活躍'),
    ], kanji)
    s.pat('wo-motte', 'Nをもって',
          ('Pakai Nをもって untuk menandai batas akhir resmi, cara, atau sikap dalam acara/pengumuman.',
           'Use Nをもって to mark a formal cutoff, means, or attitude in announcements and ceremonies.'),
          ('Pakai をもって sesudah kata benda untuk arti "dengan / terhitung mulai … (resmi)"',
           'Use をもって after a noun to mean "hereby with / as of … (formal)"'),
          ('Dengan batas (resmi)', 'Hereby with (formal)'),
          ['sotsugyou', 'shuuryou', 'shikaku', 'katsuyaku'], [
              ('{today}をもって、{tokyo}の{kougi}を{shuuryou}します', 'Terhitung hari ini, kuliah di Tokyo resmi berakhir.', 'As of today, we hereby conclude the Tokyo lectures.'),
              ('{sotsugyou}をもって、{university}の{benkyou}が{end-masu}', 'Dengan kelulusan ini, kuliah di universitas pun berakhir.', 'With graduation, university studies come to an end.'),
              ('この{shomei}をもって、{shikaku}の{seika}をみとめます', 'Dengan tanda tangan ini, hasil sertifikasi resmi diakui.', 'With this signature, we certify your qualification.'),
              ('{shinnen}と{doryoku}をもって、{tokyo}で{katsuyaku}します', 'Dengan keyakinan dan usaha, saya berkiprah di Tokyo.', 'With conviction and effort, I take an active role in Tokyo.'),
              ('{today}の{happyou}をもって、{kenkyuushitsu}の{jikken}を{shuuryou}します', 'Dengan presentasi hari ini, eksperimen lab resmi selesai.', 'With today presentation, the lab experiment concludes.'),
          ])
    s.pat('ni-itaru', 'Nにいたる',
          ('Pakai Nにいたる / Vにいたる untuk proses panjang yang akhirnya berujung pada tahap N.',
           'Use Nにいたる / Vにいたる for a long process that eventually leads up to stage N.'),
          ('Pakai にいたる sesudah kata benda/kerja untuk arti "berujung / sampai pada …"',
           'Use にいたる after a noun or verb to mean "to lead to / reach the point of …"'),
          ('Sampai pada tahap', 'Lead to / reach'),
          ['menkyo', 'shakai', 'seikatsu'], [
              ('{long}{kenkyuu}の{kekka}、{riron}が{kansei}するにいたりました', 'Hasil riset panjang berujung pada tuntasnya teori.', 'Long research finally led to completing the theory.'),
              ('{nintai}の{kunren}の{kekka}、{menkyo}の{seika}にいたりました', 'Hasil pelatihan penuh sabar berujung pada raihan lisensi.', 'Patient training finally led to earning the license.'),
              ('{every-day}の{benkyou}により、{sotsugyou}と{shuuryou}にいたりました', 'Berkat belajar tiap hari, sampailah pada kelulusan.', 'Through daily study, we reached graduation and completion.'),
              ('{shakai}の{henkaku}により、{new}{seikatsu}がひろがるにいたりました', 'Berkat transformasi masyarakat, kehidupan baru pun meluas.', 'Social transformation led to a new way of living.'),
              ('{soudan}を{tsuzukeru-v}{kekka}、{katsuyaku}の{sentaku-choice}にいたりました', 'Hasil terus berdiskusi berujung pada pilihan berkiprah.', 'Ongoing consultation led to choosing an active path.'),
          ])
    s.pat('to-naruto', '〜となると',
          ('Pakai 〜となると untuk perubahan sikap atau kenyataan begitu suatu topik atau momen besar tiba.',
           'Use 〜となると when attitudes or realities shift once a major topic or moment arrives.'),
          ('Pakai となると sesudah kata benda/kalimat untuk arti "kalau sudah menyangkut …"',
           'Use となると after a noun or clause to mean "when it comes to …"'),
          ('Kalau menyangkut', 'When it comes to'),
          ['uchuu', 'hoshizora', 'tenmondai', 'kibou'], [
              ('{shakai}での{seikatsu}となると、{joushiki}と{sekinin}が{taisetsu}です', 'Kalau menyangkut hidup di masyarakat, norma itu penting.', 'When it comes to life in society, common sense matters.'),
              ('{uchuu}や{hoshizora}の{story-n}となると、{kare}は{koe}が{bright-a}です', 'Kalau sudah menyangkut angkasa dan bintang, suaranya ceria.', 'When it comes to space and stars, his voice sounds bright.'),
              ('{sotsugyou}となると、{kibou}と{worry-n}がどちらも{aru-masu}', 'Begitu tiba saat kelulusan, harapan dan cemas sama ada.', 'When graduation arrives, both hope and worry are there.'),
              ('{tenmondai}での{sokutei}となると、{seimitsu}な{gijutsu}が{hitsuyou}です', 'Kalau menyangkut pengukuran observatorium, perlu presisi.', 'When it comes to observatory checks, precision is needed.'),
              ('{menkyo}や{shikaku}の{exam-n}となると、{minna}{seiippai}{benkyou}します', 'Kalau menyangkut ujian lisensi, semua belajar sekuat tenaga.', 'When it comes to license exams, everyone studies hard.'),
          ])
    return s.build()
