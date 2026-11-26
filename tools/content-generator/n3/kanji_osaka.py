"""Katalog resmi 96 kanji Kota 5 (Osaka · Menengah) untuk paw-69 sampai paw-84.

Mengikuti pola ``tools/content-generator/n4/kanji_kobe.py`` dan ``n5/kanji.py``:
- Tepat 6 kanji baru per paw (16 paw x 6 = 96 kanji unik).
- 0 duplikasi internal, 0 bentrok dengan 100 kanji Kota 1-2 di ``n5/kanji.py``,
  0 bentrok dengan 96 kanji Kota 3 Okayama (paw-37 s.d. paw-52), dan
  0 bentrok dengan 96 kanji Kota 4 Kobe (paw-53 s.d. paw-68).
- Total kumulatif Kota 1-5 = 100 + 96 + 96 + 96 = 388 kanji unik.
- Setiap entri memuat kata pembawa utama (``carrier``) dan minimal 2 kata contoh
  autentik berkana murni (``words``) dengan arti Bahasa Indonesia alami, tanpa
  label ujian atau kode tingkat pada teks tampilan pengguna.
- Seluruh kata pembawa mematuhi G33 (kanji penyusun kata pembawa sudah dikenal
  sampai paw bersangkutan) dan selaras 100% dengan ``docs/Kurikulum_Kota5_Osaka_atum.md``.
"""
import re

from n4.kanji_kobe import taught_by as kobe_taught_by
from n5.kanji import taught_by as n5_taught_by

PAW_START = 69
PAW_END = 84
KANJI_PER_PAW = 6

# paw | kanji | on | kun | arti ID | arti EN | kata pembawa | kana | arti kata ID | arti kata EN | kata contoh 2 | kana 2 | arti 2 ID | arti 2 EN
_DATA = """
69|阪|ハン|さか|lereng; Osaka|slope; Osaka|大阪|おおさか|Osaka|Osaka|大阪城|おおさかじょう|Kastil Osaka|Osaka Castle
69|職|ショク||pekerjaan; profesi|job, occupation|職場|しょくば|tempat kerja|workplace|職員|しょくいん|staf; pegawai|staff member
69|勤|キン・ゴン|つと.める・つと.まる|bekerja; bertugas|work, serve|出勤|しゅっきん|masuk kerja|going to work|通勤|つうきん|pergi pulang kerja|commuting to work
69|面|メン|おも・おもて・つら|wajah; permukaan|face, surface|面接|めんせつ|wawancara|interview|面白い|おもしろい|menarik; seru|interesting, fun
69|接|セツ|つ.ぐ|menyambung; bertemu|contact, connect|面接|めんせつ|wawancara|interview|直接|ちょくせつ|langsung|directly
69|験|ケン・ゲン||menguji; mengalami|test, experience|試験|しけん|ujian; tes|exam, test|体験|たいけん|pengalaman langsung|hands-on experience
70|社|シャ|やしろ|perusahaan; masyarakat|company, society|会社員|かいしゃいん|karyawan perusahaan|company employee|社会|しゃかい|masyarakat|society
70|員|イン||anggota; petugas|member, staff|会社員|かいしゃいん|karyawan perusahaan|company employee|店員|てんいん|pegawai toko|shop clerk
70|課|カ||divisi; tugas|section, department|課長|かちょう|kepala bagian|section manager|日課|にっか|rutinitas harian|daily routine
70|係|ケイ|かか.る・かかり|petugas; kaitan|person in charge, link|係員|かかりいん|petugas jaga|attendant, clerk|関係|かんけい|hubungan; kaitan|relationship, connection
70|連|レン|つら.なる・つ.れる|menghubungkan; mengajak|connect, take along|連絡|れんらく|kontak; menghubungi|contact, getting in touch|連休|れんきゅう|libur berturut-turut|consecutive holidays
70|絡|ラク|から.む・から.まる|terhubung; melilit|entwine, link|連絡|れんらく|kontak; menghubungi|contact, getting in touch|連絡先|れんらくさき|alamat kontak|contact details
71|売|バイ|う.る・う.れる|menjual; laku|sell|売る|うる|menjual|sell|売り場|うりば|konter penjualan|sales counter
71|払|フツ|はら.う|membayar|pay|払う|はらう|membayar|pay|支払い|しはらい|pembayaran|payment
71|値|チ|ね・あたい|harga; nilai|price, value|値段|ねだん|harga|price|値引き|ねびき|potongan harga|discount
71|段|ダン||tingkat; tahap|step, grade|値段|ねだん|harga|price|階段|かいだん|tangga|stairs
71|券|ケン||tiket; kupon|ticket, voucher|乗車券|じょうしゃけん|tiket naik kereta|boarding ticket|食券|しょっけん|kupon makan|meal ticket
71|現|ゲン|あらわ.れる・あらわ.す|muncul; nyata; tunai|appear, present|現金|げんきん|uang tunai|cash|現在|げんざい|saat ini|present, currently
72|注|チュウ|そそ.ぐ|menuang; memperhatikan|pour, pay attention|注文|ちゅうもん|pesanan; memesan|order|注意|ちゅうい|perhatian; peringatan|caution, attention
72|文|ブン・モン|ふみ|tulisan; kalimat|sentence, text|注文|ちゅうもん|pesanan; memesan|order|作文|さくぶん|karangan|composition, essay
72|確|カク|たし.か・たし.かめる|pasti; memastikan|certain, confirm|確認|かくにん|konfirmasi; mengecek|confirmation, check|確か|たしか|kalau tidak salah; pasti|certain, if I recall
72|認|ニン|みと.める|mengakui; memeriksa|recognize, confirm|確認|かくにん|konfirmasi; mengecek|confirmation, check|認める|みとめる|mengakui; menyetujui|recognize, approve
72|商|ショウ|あきな.う|dagang; barang|commerce, trade|商品|しょうひん|barang dagangan|merchandise, product|商店街|しょうてんがい|jalan pertokoan|shopping street
72|受|ジュ|う.ける・う.かる|menerima; lulus|receive, accept|受ける|うける|menerima; mengikuti tes|receive, take (a test)|受付|うけつけ|meja resepsionis|reception desk
73|議|ギ||rapat; membahas|deliberate, discuss|会議|かいぎ|rapat|meeting, conference|会議室|かいぎしつ|ruang rapat|meeting room
73|表|ヒョウ|おもて・あらわ.す|bagian depan; menyatakan; tabel|surface, express, chart|発表|はっぴょう|presentasi; pengumuman|presentation, announcement|予定表|よていひょう|daftar jadwal|schedule table
73|資|シ||bahan; sumber daya|resources, material|資料|しりょう|bahan rapat; dokumen|materials, handouts|資格|しかく|kualifikasi; sertifikat|qualification
73|担|タン|かつ.ぐ・にな.う|memikul; menangani|shoulder, bear|担当|たんとう|penanggung jawab|person in charge|担当者|たんとうしゃ|petugas penanggung jawab|staff in charge
73|当|トウ|あ.たる・あ.てる|tepat; mengenai; yang bersangkutan|hit, right, appropriate|担当|たんとう|penanggung jawab|person in charge|本当|ほんとう|benar; sungguh|truth, really
73|告|コク|つ.げる|memberi tahu; melaporkan|inform, report|報告|ほうこく|laporan; melapor|report|広告|こうこく|iklan|advertisement
74|類|ルイ|たぐ.い|jenis; golongan|kind, sort|書類|しょるい|dokumen; berkas|documents, paperwork|種類|しゅるい|jenis; macam|type, variety
74|郵|ユウ||pos|mail, post|郵便|ゆうびん|pos; pengiriman surat|mail, postal service|郵便局|ゆうびんきょく|kantor pos|post office
74|提|テイ|さ.げる|mengajukan; menenteng|submit, carry|提出|ていしゅつ|penyerahan; mengumpulkan|submission, hand in|提案|ていあん|usulan; proposal|proposal, suggestion
74|件|ケン||perkara; hal|matter, case|件名|けんめい|subjek pesan|subject line|用件|ようけん|urusan; keperluan|business, errand
74|数|スウ・ス|かず・かぞ.える|jumlah; menghitung|number, count|数|かず|jumlah; angka|number, count|数える|かぞえる|menghitung|count
74|印|イン|しるし|tanda; cap|mark, seal|印|しるし|tanda|mark, sign|印刷|いんさつ|mencetak|printing
75|線|セン||garis; jalur|line, track|線|せん|garis; jalur kereta|line, route|環状線|かんじょうせん|jalur lingkar kereta|loop line
75|快|カイ|こころよ.い|nyaman; cepat|pleasant, brisk|快速|かいそく|kereta cepat|rapid train|快適|かいてき|nyaman sekali|comfortable
75|速|ソク|はや.い・すみ.やか|cepat; kecepatan|fast, speed|快速|かいそく|kereta cepat|rapid train|速い|はやい|cepat|fast, quick
75|停|テイ||berhenti sementara|halt, stop|停車|ていしゃ|berhenti (kereta/bus)|train stop|バス停|ばすてい|halte bus|bus stop
75|換|カン|か.える・か.わる|menukar; mengganti|exchange, switch|乗り換え|のりかえ|pindah kereta|transfer (trains)|交換|こうかん|tukar-menukar|exchange
75|鉄|テツ||besi; rel kereta|iron, railway|地下鉄|ちかてつ|kereta bawah tanah|subway|私鉄|してつ|kereta swasta|private railway
76|混|コン|ま.じる・ま.ざる・こ.む|bercampur; padat|mix, crowded|混む|こむ|ramai; padat|be crowded|混雑|こんざつ|kepadatan; kemacetan|congestion, crowd
76|満|マン|み.ちる・み.たす|penuh|full|満員|まんいん|penuh sesak|full capacity, packed|満員電車|まんいんでんしゃ|kereta penuh sesak|packed train
76|込|コ|こ.む・こ.める|masuk ke dalam; padat|crowded, put into|申し込む|もうしこむ|mendaftar; mengajukan|apply, sign up|込み合う|こみあう|sangat padat|be congested
76|改|カイ|あらた.める・あらた.まる|mengubah; memeriksa ulang|reform, check|改札|かいさつ|gerbang tiket|ticket gate|改札口|かいさつぐち|pintu gerbang tiket|ticket gate entrance
76|札|サツ|ふだ|kartu; uang kertas|tag, banknote|改札|かいさつ|gerbang tiket|ticket gate|千円札|せんえんさつ|uang kertas seribu yen|1,000-yen bill
76|番|バン||nomor; giliran|number, turn|一番|いちばん|paling; nomor satu|number one, most|番線|ばんせん|jalur peron nomor|platform track number
77|号|ゴウ||nomor urut; gerbong|number, car|番号|ばんごう|nomor|number|一号車|いちごうしゃ|gerbong nomor satu|car number one
77|焼|ショウ|や.く・や.ける|memanggang; membakar|grill, bake|焼く|やく|memanggang|grill, bake|たこ焼き|たこやき|takoyaki|takoyaki
77|粉|フン|こ・こな|tepung; bubuk|flour, powder|粉|こな|tepung; bubuk|flour, powder|小麦粉|こむぎこ|tepung terigu|wheat flour
77|卵|ラン|たまご|telur|egg|卵|たまご|telur|egg|卵焼き|たまごやき|telur dadar gulung|rolled omelette
77|油|ユ|あぶら|minyak|oil|油|あぶら|minyak|oil|ごま油|ごまあぶら|minyak wijen|sesame oil
77|香|コウ・キョウ|か・かお.り|aroma; wangi|fragrance, aroma|香り|かおり|aroma; wangi|aroma, scent|いい香り|いいかおり|aroma sedap|nice aroma
78|塩|エン|しお|garam|salt|塩|しお|garam|salt|塩味|しおあじ|rasa asin|salty flavor
78|笑|ショウ|わら.う・え.む|tertawa; tersenyum|laugh, smile|笑う|わらう|tertawa|laugh|笑顔|えがお|wajah tersenyum|smiling face
78|街|ガイ・カイ|まち|distrik kota; jalan ramai|city street, district|商店街|しょうてんがい|jalan pertokoan|shopping arcade|繁華街|はんかがい|pusat keramaian kota|downtown entertainment district
78|活|カツ||hidup; giat|active, lively|生活|せいかつ|kehidupan sehari-hari|daily life|活気|かっき|suasana hidup dan ramai|liveliness, energy
78|盛|セイ・ジョウ|も.る・さか.ん|menyajikan penuh; meriah|serve, prosper|大盛り|おおもり|porsi besar|large serving|盛り上がる|もりあがる|menjadi meriah|get lively, heat up
78|賑|シン|にぎ.やか・にぎ.わう|ramai; meriah|bustling, lively|賑やか|にぎやか|ramai; meriah|lively, bustling|賑わう|にぎわう|dipadati pengunjung|bustle with people
79|相|ソウ・ショウ|あい|saling; lawan bicara|mutual, aspect|相談|そうだん|konsultasi; berdiskusi|consultation, talk over|相手|あいて|lawan bicara; rekan|partner, other party
79|談|ダン||berbincang; berdiskusi|talk, discuss|相談|そうだん|konsultasi; berdiskusi|consultation, talk over|冗談|じょうだん|candaan; gurauan|joke
79|比|ヒ|くら.べる|membandingkan|compare|比べる|くらべる|membandingkan|compare|比較|ひかく|perbandingan|comparison
79|較|カク||membandingkan|contrast, compare|比較|ひかく|perbandingan|comparison|比較的|ひかくてき|relatif; cukup|comparatively
79|優|ユウ|やさ.しい・すぐ.れる|ramah; unggul|kind, superior|優しい|やさしい|baik hati; ramah|kind, gentle|優秀|ゆうしゅう|unggul; cemerlang|excellent
79|差|サ|さ.す|selisih; perbedaan|difference|差|さ|selisih; perbedaan|difference, gap|時差|じさ|perbedaan waktu|time difference
80|賛|サン||setuju; mendukung|approve, agree|賛成|さんせい|setuju|agreement, approval|賛成する|さんせいする|menyetujui|agree with
80|成|セイ・ジョウ|な.る・な.す|menjadi; berhasil|become, accomplish|賛成|さんせい|setuju|agreement, approval|成功|せいこう|keberhasilan; sukses|success
80|反|ハン・タン|そ.る・そ.らす|berlawanan; balik|opposite, anti|反対|はんたい|tidak setuju; berlawanan|opposition, opposite|反応|はんのう|reaksi; tanggapan|reaction
80|対|タイ・ツイ||menghadapi; berpasangan|versus, face|反対|はんたい|tidak setuju; berlawanan|opposition, opposite|対応|たいおう|penanganan; respons|handling, response
80|意|イ||maksud; pikiran|mind, meaning|意見|いけん|pendapat|opinion|意味|いみ|arti; makna|meaning
80|点|テン||titik; poin; nilai|point, score|点|てん|poin; nilai|point, mark|良い点|よいてん|kelebihan; poin bagus|good point
81|約|ヤク||janji; kira-kira|promise, roughly|約束|やくそく|janji|promise, appointment|予約|よやく|reservasi; pemesanan|reservation
81|束|ソク|たば|ikat; janji|bundle, bind|約束|やくそく|janji|promise, appointment|花束|はなたば|buket bunga|bouquet
81|期|キ・ゴ||masa; jangka waktu|period, term|期限|きげん|batas waktu|deadline|定期券|ていきけん|kartu langganan kereta|commuter pass
81|限|ゲン|かぎ.る|batas; terbatas|limit|期限|きげん|batas waktu|deadline|限る|かぎる|terbatas pada|be limited to
81|延|エン|の.びる・の.ばす|memperpanjang; menunda|extend, postpone|延長|えんちょう|perpanjangan waktu|extension|延期|えんき|penundaan jadwal|postponement
81|直|チョク・ジキ|ただ.ちに・なお.す・なお.る|lurus; memperbaiki|straight, fix|直す|なおす|memperbaiki|fix, correct|書き直す|かきなおす|menulis ulang|rewrite
82|謝|シャ|あやま.る|minta maaf; berterima kasih|apologize, thank|謝る|あやまる|meminta maaf|apologize|感謝|かんしゃ|rasa terima kasih|gratitude
82|失|シツ|うしな.う|hilang; keliru|lose, slip|失礼|しつれい|permisi; tidak sopan|excuse me, rude|失敗|しっぱい|kegagalan; kesalahan|failure, mistake
82|解|カイ・ゲ|と.く・と.ける|mengurai; memahami|solve, untie|解決|かいけつ|penyelesaian|solution, resolution|理解|りかい|pemahaman|understanding
82|戻|レイ|もど.る・もど.す|kembali; mengembalikan|return, put back|戻る|もどる|kembali|go back, return|払い戻し|はらいもどし|pengembalian uang|refund
82|済|サイ|す.む・す.ます|selesai; beres|finish, settle|済む|すむ|selesai; beres|be finished, settle|返済|へんさい|pelunasan|repayment
82|困|コン|こま.る|kesulitan; bingung|trouble, be stuck|困る|こまる|kesulitan; bingung|be troubled, stuck|困難|こんなん|kesulitan berat|difficulty
83|育|イク|そだ.つ・そだ.てる|tumbuh; mendidik|grow, raise|育てる|そだてる|membesarkan; melatih|raise, nurture|教育|きょういく|pendidikan|education
83|努|ド|つと.める|berusaha keras|exert effort|努力|どりょく|usaha keras|effort, hard work|努める|つとめる|berupaya sungguh-sungguh|strive, endeavor
83|力|リョク・リキ|ちから|tenaga; kemampuan|power, strength|努力|どりょく|usaha keras|effort, hard work|協力|きょうりょく|kerja sama|cooperation
83|標|ヒョウ||tanda; sasaran|mark, target|目標|もくひょう|target; tujuan|goal, target|標準語|ひょうじゅんご|bahasa standar|standard language
83|達|タツ||mencapai; jamak|reach, attain|達成|たっせい|pencapaian|achievement|上達|じょうたつ|kemajuan keterampilan|improvement, progress
83|実|ジツ|み・みの.る|nyata; buah|real, fruit|実力|じつりょく|kemampuan nyata|true ability|実は|じつは|sebenarnya|actually, to tell the truth
84|感|カン||merasa; terkesan|feel, emotion|感謝|かんしゃ|rasa terima kasih|gratitude|感想|かんそう|kesan; tanggapan|impression, thoughts
84|夢|ム|ゆめ|mimpi; cita-cita|dream|夢|ゆめ|mimpi; cita-cita|dream|夢中|むちゅう|asyik sekali|absorbed in
84|希|キ||berharap; jarang|hope, rare|希望|きぼう|harapan; keinginan|hope, wish|希望する|きぼうする|berharap; memilih|hope for, request
84|望|ボウ・モウ|のぞ.む|berharap; memandang|hope, look out|希望|きぼう|harapan; keinginan|hope, wish|展望台|てんぼうだい|dek observasi|observation deck
84|未|ミ||belum|not yet|未来|みらい|masa depan|future|未満|みまん|kurang dari|less than
84|進|シン|すす.む・すす.める|maju; melanjutkan|advance, proceed|進む|すすむ|maju; melangkah|advance, move forward|進路|しんろ|arah langkah; jalur karir|future path
"""

_KANJI_RE = re.compile(r'[\u3400-\u4dbf\u4e00-\u9fff\U00020000-\U000323af]')

_ROMA = {
    'あ': 'a', 'い': 'i', 'う': 'u', 'え': 'e', 'お': 'o',
    'か': 'ka', 'き': 'ki', 'く': 'ku', 'け': 'ke', 'こ': 'ko',
    'さ': 'sa', 'し': 'shi', 'す': 'su', 'せ': 'se', 'そ': 'so',
    'た': 'ta', 'ち': 'chi', 'つ': 'tsu', 'て': 'te', 'と': 'to',
    'な': 'na', 'に': 'ni', 'ぬ': 'nu', 'ね': 'ne', 'の': 'no',
    'は': 'ha', 'ひ': 'hi', 'ふ': 'fu', 'へ': 'he', 'ほ': 'ho',
    'ま': 'ma', 'み': 'mi', 'む': 'mu', 'め': 'me', 'も': 'mo',
    'や': 'ya', 'ゆ': 'yu', 'よ': 'yo',
    'ら': 'ra', 'り': 'ri', 'る': 'ru', 'れ': 're', 'ろ': 'ro',
    'わ': 'wa', 'を': 'o', 'ん': 'n',
    'が': 'ga', 'ぎ': 'gi', 'ぐ': 'gu', 'げ': 'ge', 'ご': 'go',
    'ざ': 'za', 'じ': 'ji', 'ず': 'zu', 'ぜ': 'ze', 'ぞ': 'zo',
    'だ': 'da', 'ぢ': 'ji', 'づ': 'zu', 'で': 'de', 'ど': 'do',
    'ば': 'ba', 'び': 'bi', 'ぶ': 'bu', 'べ': 'be', 'ぼ': 'bo',
    'ぱ': 'pa', 'ぴ': 'pi', 'ぷ': 'pu', 'ぺ': 'pe', 'ぽ': 'po',
    'ぁ': 'a', 'ぃ': 'i', 'ぅ': 'u', 'ぇ': 'e', 'ぉ': 'o',
}
_YOON = {'ゃ': 'a', 'ゅ': 'u', 'ょ': 'o'}
_LONG = {'a': 'ā', 'i': 'ī', 'u': 'ū', 'e': 'ē', 'o': 'ō'}


def _romaji_of(kana):
    """Konversi kana ke romaji Hepburn bermakron (mandiri tanpa import core.py)."""
    text = ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in kana)
    out = []
    i = 0
    while i < len(text):
        c = text[i]
        nxt = text[i + 1] if i + 1 < len(text) else ''
        if c == 'ー':
            if out and out[-1] and out[-1][-1] in _LONG:
                out[-1] = out[-1][:-1] + _LONG[out[-1][-1]]
            i += 1
            continue
        if c == 'っ':
            r = _ROMA.get(nxt, '')
            out.append('t' if r.startswith('ch') else r[:1])
            i += 1
            continue
        if nxt in _YOON and c in _ROMA:
            base = _ROMA[c]
            out.append(base[:-1] + _YOON[nxt] if base in ('shi', 'chi', 'ji') else base[:-1] + 'y' + _YOON[nxt])
            i += 2
            continue
        if nxt and nxt in 'ぁぃぅぇぉ' and c in _ROMA:
            out.append(_ROMA[c][:-1] + _ROMA[nxt])
            i += 2
            continue
        if c == 'ん':
            out.append("n'" if nxt and nxt in 'あいうえおやゆよ' else 'n')
            i += 1
            continue
        out.append(_ROMA.get(c, c))
        i += 1
    res = ''.join(out)
    for a, b in (('ou', 'ō'), ('oo', 'ō'), ('uu', 'ū'), ('aa', 'ā')):
        res = res.replace(a, b)
    return res


def _word_entry(jp, kana, meaning_id, meaning_en):
    return {
        'jp': jp,
        'kana': kana,
        'romaji': _romaji_of(kana),
        'id': meaning_id,
        'meaning': meaning_id,
        'english': meaning_en,
    }


KANJI = []
for _line in _DATA.strip().splitlines():
    (
        _paw,
        _char,
        _on,
        _kun,
        _meaning,
        _english,
        _jp,
        _kana,
        _carrier_meaning,
        _carrier_english,
        _jp2,
        _kana2,
        _meaning2,
        _english2,
    ) = _line.split('|')
    _carrier = _word_entry(_jp, _kana, _carrier_meaning, _carrier_english)
    _second = _word_entry(_jp2, _kana2, _meaning2, _english2)
    KANJI.append({
        'id': f'kanji:{_char}',
        'paw': int(_paw),
        'pawId': f'paw-{int(_paw):02d}',
        'char': _char,
        'on': _on,
        'kun': _kun,
        'meaning': _meaning,
        'english': _english,
        'carrier': _carrier,
        'words': [dict(_carrier), dict(_second)],
    })

PAW_KANJI = {
    paw: [entry for entry in KANJI if entry['paw'] == paw]
    for paw in range(PAW_START, PAW_END + 1)
}


def by_paw(paw):
    """Daftar 6 entri kanji Kota 5 Osaka yang dikenalkan pada ``paw`` (69..84 atau ``'paw-69'``..``'paw-84'``)."""
    if isinstance(paw, str) and paw.startswith('paw-'):
        paw = int(paw.split('-', 1)[1])
    return list(PAW_KANJI.get(paw, ()))


def taught_by(paw, include_n5=False, include_okayama=False, include_kobe=False):
    """Himpunan kanji Kota 5 Osaka yang sudah diajarkan sampai ``paw``.

    - Jika ``include_n5=True``, menyertakan pula seluruh kanji Kota 1-2 (``n5/kanji.py``).
    - Jika ``include_okayama=True``, menyertakan pula seluruh kanji Kota 3 Okayama.
    - Jika ``include_kobe=True``, menyertakan pula seluruh kanji Kota 4 Kobe.
    """
    chars = {entry['char'] for entry in KANJI if entry['paw'] <= paw}
    if include_n5:
        chars |= n5_taught_by(paw)
    if include_okayama or include_kobe:
        if include_kobe:
            chars |= kobe_taught_by(paw, include_n5=include_n5, include_okayama=include_okayama)
        else:
            chars |= kobe_taught_by(paw, include_n5=False, include_okayama=True) - {
                c for c in kobe_taught_by(paw, include_n5=False, include_okayama=False)
            }
    return chars


def spell(jp, kana, paw):
    """Kembalikan ``jp`` bila semua kanji di dalamnya sudah diajarkan sampai ``paw``
    (kumulatif Kota 1-5); jika belum, kembalikan ``kana``.
    """
    known = taught_by(paw, include_n5=True, include_okayama=True, include_kobe=True)
    return jp if set(_KANJI_RE.findall(jp)) <= known else kana


def apply(items, en, offset=292):
    """Daftarkan atau perbarui 96 kartu kanji Kota 5 Osaka ke kamus ``items`` dan ``en``."""
    for index, entry in enumerate(KANJI):
        char = entry['char']
        carrier = {
            'jp': entry['carrier']['jp'],
            'kana': entry['carrier']['kana'],
            'meaning': entry['carrier']['meaning'],
        }
        en(entry['meaning'], entry['english'])
        en(carrier['meaning'], entry['carrier']['english'])
        for w in entry['words'][1:]:
            en(w['meaning'], w['english'])
        key = f'kanji:{char}'
        if key not in items:
            items[key] = {
                'id': key,
                'type': 'kanji',
                'jp': char,
                'meaning': entry['meaning'],
                'on': entry['on'],
                'kun': entry['kun'],
            }
        item = items[key]
        item.update(
            jlpt='N3',
            paw=entry['paw'],
            on=entry['on'],
            kun=entry['kun'],
            carrier=dict(carrier),
            coverageOrder=offset + index,
        )
        extra_words = [
            {'jp': w['jp'], 'kana': w['kana'], 'meaning': w['meaning']}
            for w in entry['words']
        ]
        existing = [w for w in item.get('words', []) if w['jp'] not in {x['jp'] for x in extra_words}]
        item['words'] = (extra_words + existing)[:6]
        item['example'] = carrier['jp']
        item['audioText'] = carrier['kana'].split('・')[0]
