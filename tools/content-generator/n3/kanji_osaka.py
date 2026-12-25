"""Katalog kanji N3 Kota 5 Osaka: Paw 85–108, 120 kanji (5 per Paw, `docs/arsip/Rancangan_N3_atum.md`).

Format baris sama dengan `n4/kanji_kobe.py`. Semua kata pembawa sudah dikenal sejak N5/N4 (G31–G33), jadi urutan
kanji tetap urutan katalog ini. Nomor Paw ditulis ulang `build.py` dari susunan 24 Paw.
"""
from n4.kanji_okayama import apply_entries, parse

_DATA = """
85|同|ドウ|おな.じ|sama|same, agree|同じ|おなじ|sama|same
85|社|シャ|やしろ|perusahaan; kuil|company, firm|会社|かいしゃ|perusahaan|company
85|員|イン||anggota; pegawai|employee, member|店員|てんいん|pegawai toko|shop clerk
85|題|ダイ||judul; topik|topic, subject|問題|もんだい|masalah, soal|problem, question
85|意|イ||pikiran; makna|idea, mind|意味|いみ|arti, makna|meaning
86|不|フ、ブ||tidak; bukan|negative, non-|不便|ふべん|tidak praktis|inconvenient
86|用|ヨウ|もち.いる|urusan; keperluan|utilize, business|用事|ようじ|urusan, keperluan|errand, business
86|度|ド、ト|たび、-た.い|kali; derajat|degrees, occurrence|一度|いちど|satu kali, sekali|once
86|以|イ|もっ.て|sejak; dengan|by means of, because|以外|いがい|selain|except, other than
86|界|カイ||dunia; batas|world, boundary|世界|せかい|dunia|world
87|教|キョウ|おし.える、おそ.わる|mengajar|teach, faith|教室|きょうしつ|ruang kelas|classroom
87|売|バイ|う.る、う.れる|menjual|sell|売る|うる|menjual|to sell
87|台|ダイ、タイ|うてな、われ|alas; meja|pedestal, a stand|台所|だいどころ|dapur|kitchen
87|広|コウ|ひろ.い、ひろ.まる|luas|wide, broad|広い|ひろい|luas|wide, spacious
87|足|ソク|あし、た.りる|kaki; cukup|leg, foot|足|あし|kaki|foot, leg
88|銀|ギン|しろがね|perak|silver|銀行|ぎんこう|bank|bank
88|験|ケン、ゲン|あかし、しるし|uji; coba|verification, effect|試験|しけん|ujian|exam
88|英|エイ|はなぶさ|Inggris; unggul|england, english|英語|えいご|bahasa Inggris|English language
88|去|キョ、コ|さ.る、-さ.る|pergi; lampau|gone, past|去年|きょねん|tahun lalu|last year
88|答|トウ|こた.える、こた.え|menjawab|solution, answer|答え|こたえ|jawaban|answer
89|注|チュウ|そそ.ぐ、さ.す|menuang; perhatian|pour, irrigate|注意する|ちゅういする|menegur, memperingatkan|to warn, to caution
89|古|コ|ふる.い、ふる-|tua; lama|old|古い|ふるい|lama|old (things)
89|図|ズ、ト|え、はか.る|gambar; peta|map, drawing|地図|ちず|peta|map
89|週|シュウ||minggu|week|今週|こんしゅう|minggu ini|this week
89|紙|シ|かみ|kertas|paper|紙|かみ|kertas|paper
90|黒|コク|くろ、くろ.ずむ|hitam|black|黒|くろ|hitam (warna)|black (color)
90|夕|セキ|ゆう|sore|evening|夕立|ゆうだち|hujan deras sore hari|evening shower
90|鳥|チョウ|とり|burung|bird, chicken|鳥|とり|burung|bird
90|牛|ギュウ|うし|sapi|cow|牛肉|ぎゅうにく|daging sapi|beef
90|犬|ケン|いぬ、いぬ-|anjing|dog|犬|いぬ|anjing|dog
91|議|ギ||musyawarah|deliberation, consultation|会議|かいぎ|rapat|meeting
91|民|ミン|たみ|rakyat; warga|people, nation|住民|じゅうみん|warga|resident
91|連|レン|つら.なる、つら.ねる|sambung; bawa serta|take along, lead|連休|れんきゅう|libur panjang|long holiday weekend
91|回|カイ、エ|まわ.る、-まわ.る|putar; kali|-times, round|回す|まわす|memutar|to turn, to twist
91|米|ベイ、マイ|こめ、よね|beras|rice, usa|米|こめ|beras|uncooked rice
92|経|ケイ、キョウ|へ.る、た.つ|melewati; mengelola|sutra, longitude|経験|けいけん|pengalaman|experience
92|最|サイ、シュ|もっと.も、つま|paling|utmost, most|最悪|さいあく|parah sekali, sial banget|the worst
92|現|ゲン|あらわ.れる、あらわ.す|muncul; sekarang|present, existing|現金|げんきん|uang tunai|cash
92|当|トウ|あ.たる、あ.たり|kena; tepat|hit, right|本当|ほんとう|sungguh|really
92|治|ジ、チ|おさ.める、おさ.まる、なお.る|sembuh; memerintah|reign, be at peace|治る|なおる|sembuh|to recover, to heal
93|取|シュ|と.る、と.り|mengambil|take, fetch|間取り|まどり|denah ruangan|floor plan
93|加|カ|くわ.える、くわ.わる|menambah|add, addition|参加者|さんかしゃ|peserta|participant
93|受|ジュ|う.ける、-う.け|menerima|accept, undergo|受け取る|うけとる|menerima|to receive
93|初|ショ|はじ.め、はじ.めて|pertama; awal|first time, beginning|初めて|はじめて|pertama kali|for the first time
93|指|シ|ゆび、さ.す|jari; menunjuk|finger, point to|指定席|していせき|kursi reservasi|reserved seat
94|将|ショウ||pemimpin; akan|leader, soon|将来|しょうらい|masa depan|future
94|向|コウ|む.く、む.い|arah; menghadap|yonder, facing|向かい|むかい|seberang|across the way
94|際|サイ|きわ、-ぎわ|tepi; saat|occasion, side|窓際|まどぎわ|dekat jendela|by the window
94|面|メン、ベン|おも、おもて|muka; permukaan|mask, face|面白い|おもしろい|menarik|interesting
94|側|ソク|かわ、がわ|sisi|side, lean|窓側|まどがわ|kursi dekat jendela|window seat
95|任|ニン|まか.せる、まか.す|tugas; mempercayakan|responsibility, duty|任せる|まかせる|mempercayakan, menyerahkan tugas|to entrust, to leave to someone
95|引|イン|ひ.く、ひ.き|menarik|pull, tug|引く|ひく|menarik|to pull
95|興|コウ、キョウ|おこ.る|minat; bangkit|interest, entertain|興味|きょうみ|minat, ketertarikan|interest
95|増|ゾウ|ま.す、ま.し、ふ.える|bertambah|increase, add|増える|ふえる|bertambah|to increase
95|確|カク、コウ|たし.か、たし.かめる|pasti|assurance, firm|確かに|たしかに|betul juga, memang|indeed, certainly
96|標|ヒョウ|しるべ|tanda; sasaran|signpost, target|目標|もくひょう|target, tujuan|goal, target
96|格|カク、コウ||tingkat; status|status, rank|合格|ごうかく|lulus (ujian)|passing (an exam)
96|局|キョク|つぼね|kantor; biro|bureau, board|薬局|やっきょく|apotek|pharmacy
96|状|ジョウ||keadaan; surat|status quo, conditions|送り状|おくりじょう|label pengiriman|shipping label
96|球|キュウ|たま|bola|ball, sphere|野球|やきゅう|bisbol|baseball
97|役|ヤク、エキ||peran; tugas|duty, war|役所|やくしょ|kantor pemerintah kota|city office
97|付|フ|つ.ける、-つ.ける|menempel|adhere, attach|受付|うけつけ|meja resepsionis, loket informasi|reception desk
97|由|ユ、ユウ|よし、よ.る|alasan; asal|wherefore, a reason|理由|りゆう|alasan|reason
97|難|ナン|かた.い、-がた.い、むずか.しい|sulit|difficult, impossible|難しい|むずかしい|sulit, susah|difficult, hard
97|優|ユウ、ウ|やさ.しい、すぐ.れる|ramah; unggul|tenderness, excel|優しそう|やさしそう|kelihatan baik hati|looks kind
98|収|シュウ|おさ.める、おさ.まる|mengumpulkan; menerima|income, obtain|収集日|しゅうしゅうび|hari pengambilan sampah|collection day
98|番|バン|つが.い|giliran; nomor|turn, number in a series|一番|いちばん|paling|most, number one
98|術|ジュツ|すべ|teknik; seni|art, technique|美術館|びじゅつかん|museum seni|art museum
98|配|ハイ|くば.る|membagi; mengantar|distribute, spouse|心配|しんぱい|khawatir|worry, concern
98|声|セイ、ショウ|こえ、こわ-|suara|voice|声|こえ|suara|voice
99|然|ゼン、ネン|しか、しか.り|begitu; alam|sort of thing, so|全然|ぜんぜん|sama sekali (+negatif)|not at all (+negative)
99|葉|ヨウ|は|daun|leaf, plane|言葉|ことば|kata, bahasa|word, language
99|形|ケイ、ギョウ|かた、-がた|bentuk|shape, form|人形|にんぎょう|boneka|doll
99|好|コウ|この.む、す.く|suka|fond, pleasing|好き|すき|suka|liked, fond of
99|頭|トウ、ズ|あたま、かしら|kepala|head, counter for large animals|頭|あたま|kepala|head
100|失|シツ|うしな.う、う.せる|hilang; gagal|lose, error|失礼します|しつれいします|permisi (masuk/pamit)|excuse me
100|差|サ|さ.す、さ.し|beda; menyodorkan|distinction, difference|差す|さす|memakai (payung)|to open (an umbrella)
100|横|オウ|よこ|samping|sideways, side|横|よこ|samping|beside
100|呼|コ|よ.ぶ|memanggil|call, call out to|呼ぶ|よぶ|memanggil|to call
100|達|タツ、ダ|-たち|sampai; mencapai|accomplished, reach|配達|はいたつ|pengantaran|delivery
101|良|リョウ|よ.い、-よ.い|baik|good, pleasing|良い|よい|bagus|good
101|満|マン、バン|み.ちる、み.つ|penuh|full, fullness|満員電車|まんいんでんしゃ|kereta penuh sesak|packed train
101|突|トツ、カ|つ.く|menusuk; menonjol|stab, protruding|突き当たり|つきあたり|ujung jalan|end of the street
101|路|ロ、ル|-じ、みち|jalan|path, route|路面電車|ろめんでんしゃ|trem|streetcar, tram
101|他|タ|ほか|lain|other, another|他|ほか|yang lain|other
102|速|ソク|はや.い、はや-|cepat|quick, fast|速い|はやい|cepat|fast
102|号|ゴウ|さけ.ぶ、よびな|nomor|nickname, number|号室|ごうしつ|nomor kamar|room number
102|苦|ク|くる.しい、-ぐる.しい、にが.い|pahit; susah|suffering, trial|苦い|にがい|pahit|bitter
102|具|グ|そな.える、つぶさ.に|alat|tool, utensil|家具|かぐ|perabot|furniture
102|辞|ジ|や.める、いな.む|kata; mundur|resign, word|辞書|じしょ|kamus|dictionary
103|込||-こ.む、こ.む|masuk; padat|crowded, mixture|申し込み|もうしこみ|pendaftaran|application
103|顔|ガン|かお|wajah|face, expression|顔|かお|wajah|face
103|宿|シュク|やど、やど.る|penginapan|inn, lodging|宿題|しゅくだい|PR|homework
103|覚|カク|おぼ.える、さ.ます|mengingat; sadar|memorize, learn|覚える|おぼえる|mengingat, menghafal|to remember, to memorize
103|留|リュウ、ル|と.める、と.まる|tinggal; menahan|detain, fasten|留学|りゅうがく|kuliah di luar negeri|studying abroad
104|散|サン|ち.る、ち.らす|tersebar|scatter, disperse|散歩|さんぽ|jalan-jalan santai|a stroll, walk
104|喜|キ|よろこ.ぶ、よろこ.ばす|gembira|rejoice, take pleasure in|喜ぶ|よろこぶ|senang, gembira|to be glad, to rejoice
104|押|オウ|お.す、お.し-|menekan; mendorong|push, stop|押す|おす|menekan, mendorong|to push, to press
104|曲|キョク|ま.がる、ま.げる|belok; lagu|bend, music|曲がる|まがる|belok|to turn
104|払|フツ、ヒツ|はら.う、-はら.い|membayar|pay, clear out|払う|はらう|membayar|to pay
105|庭|テイ|にわ|taman|courtyard, garden|庭|にわ|taman|garden
105|勤|キン、ゴン|つと.める、-づと.め|bekerja; dinas|diligence, become employed|転勤|てんきん|pindah tugas kerja|job transfer
105|居|キョ、コ|い.る、-い|tinggal; berada|reside, to be|新居|しんきょ|rumah baru|new home
105|困|コン|こま.る|susah; repot|quandary, become distressed|困る|こまる|kesulitan, bingung|to be troubled
105|刻|コク|きざ.む、きざ.み|mengukir; waktu|engrave, cut fine|遅刻|ちこく|terlambat|being late, tardiness
106|願|ガン|ねが.う、-ねがい|memohon|petition, request|お願いします|おねがいします|mohon bantuannya, tolong|please (request)
106|絵|カイ、エ||gambar|picture, drawing|絵|え|gambar, lukisan|picture, drawing
106|越|エツ、オツ|こ.す、-こ.す|melewati; pindah|surpass, cross over|引っ越し|ひっこし|pindahan rumah/kota|moving house
106|欲|ヨク|ほっ.する、ほ.しい|ingin|longing, covetousness|欲しい|ほしい|ingin (benda)|want (something)
106|互|ゴ|たが.い、かたみ.に|saling|mutually, reciprocally|お互い様|おたがいさま|sama-sama saling membantu|we are in the same boat
107|束|ソク|たば、たば.ねる|ikat; berkas|bundle, sheaf|花束|はなたば|buket bunga|bouquet of flowers
107|列|レツ、レ||baris|file, row|行列|ぎょうれつ|antrean panjang|long line, queue
107|遊|ユウ、ユ|あそ.ぶ、あそ.ばす|bermain|play|遊ぶ|あそぶ|bermain|to play
107|迷|メイ|まよ.う|bingung; tersesat|astray, be perplexed|迷う|まよう|tersesat|to get lost
107|夢|ム、ボウ|ゆめ、ゆめ.みる|mimpi|dream, vision|夢|ゆめ|mimpi, cita-cita|dream
108|緒|ショ、チョ|お、いとぐち|tali; awal|thong, beginning|一緒|いっしょ|bersama|together
108|草|ソウ|くさ、くさ-|rumput|grass, weeds|草取り|くさとり|mencabut rumput|weeding
108|暮|ボ|く.れる、く.らす|senja; hidup|evening, twilight|一人暮らし|ひとりぐらし|hidup sendiri|living alone
108|慣|カン|な.れる、な.らす|terbiasa|accustomed, get used to|慣れる|なれる|terbiasa|to get used to
108|泳|エイ|およ.ぐ|berenang|swim|泳ぐ|およぐ|berenang|to swim
"""

KANJI = parse(_DATA)

# (kanji, kunci kata pembawa, bacaan kanji di kata itu) untuk `N4Paw.make_carrier`.
CARRIERS = [
    ('同', 'same', 'おな'),
    ('社', 'company', 'しゃ'),
    ('員', 'clerk', 'いん'),
    ('題', 'mondai', 'だい'),
    ('意', 'meaning-n', 'い'),
    ('不', 'fuben', 'ふ'),
    ('用', 'errand-n', 'よう'),
    ('度', 'once-t', 'ど'),
    ('以', 'igai', 'い'),
    ('界', 'world-n', 'かい'),
    ('教', 'classroom', 'きょう'),
    ('売', 'sell', 'う'),
    ('台', 'kitchen', 'だい'),
    ('広', 'wide-a', 'ひろ'),
    ('足', 'foot', 'あし'),
    ('銀', 'bank', 'ぎん'),
    ('験', 'exam-n', 'けん'),
    ('英', 'english-lang', 'えい'),
    ('去', 'last-year', 'きょ'),
    ('答', 'answer-n', 'こた'),
    ('注', 'chuui-suru', 'ちゅう'),
    ('古', 'old', 'ふる'),
    ('図', 'map', 'ず'),
    ('週', 'this-week', 'しゅう'),
    ('紙', 'paper', 'かみ'),
    ('黒', 'black-n', 'くろ'),
    ('夕', 'yuudachi', 'ゆう'),
    ('鳥', 'bird', 'とり'),
    ('牛', 'beef', 'ぎゅう'),
    ('犬', 'dog', 'いぬ'),
    ('議', 'meeting-n', 'ぎ'),
    ('民', 'juumin', 'みん'),
    ('連', 'renkyuu', 'れん'),
    ('回', 'turn-dial', 'まわ'),
    ('米', 'rice', 'こめ'),
    ('経', 'experience', 'けい'),
    ('最', 'saiaku', 'さい'),
    ('現', 'cash-n', 'げん'),
    ('当', 'really', 'とう'),
    ('治', 'naoru-v', 'なお'),
    ('取', 'madori', 'ど'),
    ('加', 'sankasha', 'か'),
    ('受', 'uketoru-v', 'う'),
    ('初', 'hajimete', 'はじ'),
    ('指', 'shiteiseki', 'し'),
    ('将', 'shourai', 'しょう'),
    ('向', 'mukai', 'む'),
    ('際', 'madogiwa', 'ぎわ'),
    ('面', 'interesting', 'おも'),
    ('側', 'madogawa', 'がわ'),
    ('任', 'makaseru-v', 'まか'),
    ('引', 'pull-v', 'ひ'),
    ('興', 'kyoumi', 'きょう'),
    ('増', 'fueru-v', 'ふ'),
    ('確', 'tashikani', 'たし'),
    ('標', 'mokuhyou', 'ひょう'),
    ('格', 'goukaku', 'かく'),
    ('局', 'yakkyoku', 'きょく'),
    ('状', 'okurijou', 'じょう'),
    ('球', 'baseball', 'きゅう'),
    ('役', 'yakusho', 'やく'),
    ('付', 'uketsuke', 'つけ'),
    ('由', 'riyuu', 'ゆう'),
    ('難', 'difficult-a', 'むずか'),
    ('優', 'yasashisou', 'やさ'),
    ('収', 'shuushuubi', 'しゅう'),
    ('番', 'most', 'ばん'),
    ('術', 'bijutsukan', 'じゅつ'),
    ('配', 'worry-n', 'ぱい'),
    ('声', 'koe', 'こえ'),
    ('然', 'not-at-all', 'ぜん'),
    ('葉', 'word-n', 'ば'),
    ('形', 'ningyou', 'ぎょう'),
    ('好', 'like-na', 'す'),
    ('頭', 'head', 'あたま'),
    ('失', 'shitsureishimasu', 'しつ'),
    ('差', 'sasu-v', 'さ'),
    ('横', 'beside', 'よこ'),
    ('呼', 'call-v', 'よ'),
    ('達', 'haitatsu', 'たつ'),
    ('良', 'good', 'よ'),
    ('満', 'manindensha', 'まん'),
    ('突', 'tsukiatari', 'つ'),
    ('路', 'tram', 'ろ'),
    ('他', 'other', 'ほか'),
    ('速', 'fast-a', 'はや'),
    ('号', 'goushitsu', 'ごう'),
    ('苦', 'nigai-a', 'にが'),
    ('具', 'kagu', 'ぐ'),
    ('辞', 'dictionary', 'じ'),
    ('込', 'moushikomi', 'こ'),
    ('顔', 'face', 'かお'),
    ('宿', 'homework', 'しゅく'),
    ('覚', 'remember-v', 'おぼ'),
    ('留', 'study-abroad', 'りゅう'),
    ('散', 'sanpo-n', 'さん'),
    ('喜', 'glad-v', 'よろこ'),
    ('押', 'push-v', 'お'),
    ('曲', 'turn-v', 'ま'),
    ('払', 'pay-v', 'はら'),
    ('庭', 'garden', 'にわ'),
    ('勤', 'tenkin', 'きん'),
    ('居', 'shinkyo', 'きょ'),
    ('困', 'trouble-v', 'こま'),
    ('刻', 'chikoku', 'こく'),
    ('願', 'onegaishimasu', 'ねが'),
    ('絵', 'picture-n', 'え'),
    ('越', 'hikkoshi', 'こ'),
    ('欲', 'want-thing', 'ほ'),
    ('互', 'otagaisama', 'たが'),
    ('束', 'flower-bouquet', 'たば'),
    ('列', 'gyouretsu', 'れつ'),
    ('遊', 'play-v', 'あそ'),
    ('迷', 'mayou-v', 'まよ'),
    ('夢', 'dream-n', 'ゆめ'),
    ('緒', 'together', 'しょ'),
    ('草', 'kusatori', 'くさ'),
    ('暮', 'hitorigurashi', 'ぐ'),
    ('慣', 'nareru-v', 'な'),
    ('泳', 'swim-v', 'およ'),
]


def apply(items, en, offset):
    """Daftarkan kartu kanji N3 Osaka ke kamus `items` dan `en`, bertanda JLPT N3."""
    apply_entries(KANJI, items, en, offset)
    for entry in KANJI:
        items[f"kanji:{entry['char']}"]['jlpt'] = 'N3'
