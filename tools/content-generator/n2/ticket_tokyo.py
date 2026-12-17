"""Tes tiket Kota 9 Yokohama -> Kota 10 Tokyo (`tiket-tokyo`), bentuknya sama dengan n2/ticket_yokohama.py.

20 soal tanpa bantuan dari materi Yokohama (Paw 193–216): 16 soal situasi `L04`, 2 isian `L09`, dan 2 ketik `L07`.
Tema: hari terakhir di Yokohama sebelum pindah ke Tokyo. Tag butirnya dihitung dari kalimat jawaban lewat kamus Paw
Yokohama, jadi hanya kata, pola, dan kanji yang sudah diajarkan sampai Paw 216 yang boleh muncul.
"""
from n4.common import text
from n3.ticket_osaka import build_ticket

TICKET_ID = 'tiket-tokyo'
TICKET_PASS_SCORE = 0.85
LIMIT = 216

S1, S2, S3 = '1. Pelabuhan & Pecinan', '2. Bata Merah & Bisnis', '3. Proyek & Taman'
S4, S5, S6 = '4. Badai & Sejarah', '5. Rapat & Jalur Teluk', '6. Berita & Pamit ke Tokyo'

# (jenis, bagian, can-do, petunjuk, pilihan atau (sebelum, sesudah, pilihan), jawaban, pola)
SPEC = [
    ('L04', S1, ['K1'], 'Ceritakan bahwa Yokohama berubah besar berawal dari perdagangan:',
     ['貿易をけいきに、横浜は大きく変わりました。',
      '貿易にさきだって、横浜は大きく変わりました。',
      '貿易をとわず、横浜は大きく変わりました。'],
     '貿易をけいきに、横浜は大きく変わりました。', ['wo-keiki-ni']),
    ('L04', S1, ['K1'], 'Sebelum menandatangani kontrak resmi, jelaskan kamu mempertimbangkan isinya baik-baik:',
     ['契約にさいして、内容をよく考えます。',
      '契約をとわず、内容をよく考えます。',
      '契約だけあって、内容をよく考えます。'],
     '契約にさいして、内容をよく考えます。', ['ni-saishite']),
    ('L04', S1, ['K1'], 'Beri tahu teman bahwa Pecinan Chukagai selalu ramai tanpa memandang cuaca:',
     ['中華街は天気をとわず観光客が多いです。',
      '中華街は天気ばかりに観光客が多いです。',
      '中華街は天気につけて観光客が多いです。'],
     '中華街は天気をとわず観光客が多いです。', ['wo-towazu']),
    ('L04', S1, ['K2'], 'Puji aroma kedai di Pecinan yang memang sesuai reputasi autentiknya:',
     ['本場の料理屋だけあって、香りがすばらしいです。',
      '本場の料理屋ばかりに、香りがすばらしいです。',
      '本場の料理屋きり、香りがすばらしいです。'],
     '本場の料理屋だけあって、香りがすばらしいです。', ['dake-atte']),
    ('L04', S2, ['K2'], 'Jelaskan bahwa justru karena Gudang Bata Merah bersejarah, banyak turis datang:',
     ['あかれんがの倉庫は歴史があるだけに、観光客が多いです。',
      'あかれんがの倉庫は歴史があるばかりに、観光客が多いです。',
      'あかれんがの倉庫は歴史があるきり、観光客が多いです。'],
     'あかれんがの倉庫は歴史があるだけに、観光客が多いです。', ['dake-ni']),
    ('L04', S2, ['K2'], 'Kagumi Gudang Bata Merah yang dilihat dari bangunannya saja sudah seperti seni:',
     ['あかれんがの倉庫は建物からして芸術のようです。',
      'あかれんがの倉庫は建物につけて芸術のようです。',
      'あかれんがの倉庫は建物をめぐって芸術のようです。'],
     'あかれんがの倉庫は建物からして芸術のようです。', ['kara-shite']),
    ('L04', S2, ['K3'], 'Di kantor, jelaskan kamu menyusun rencana baru dengan menimbang pengalaman gagal:',
     ['失敗の経験をふまえて、新しい計画を作りました。',
      '失敗の経験にかけては、新しい計画を作りました。',
      '失敗の経験のあまり、新しい計画を作りました。'],
     '失敗の経験をふまえて、新しい計画を作りました。', ['wo-fumaete']),
    ('L09', S2, ['K2'], 'Lengkapi: dukungan kantor dilanjutkan berdasarkan kontrak kerja sama.',
     ('協力の契約', '、支援を続けます。', ['にもとづいて', 'にかけては', 'をめぐって']),
     'にもとづいて', ['ni-motozuite']),
    ('L04', S3, ['K3'], 'Ingatkan teman bahwa tidak berarti asal harganya murah pasti bagus:',
     ['値段が安ければいいというものではありません。',
      '値段が安ければいいものがあります。',
      '値段が安ければいいかぎりです。'],
     '値段が安ければいいというものではありません。', ['to-iu-mono-dewa-nai']),
    ('L04', S3, ['K3'], 'Sampaikan keinginan: kalau memang bisa tinggal dekat Taman Yamashita, ingin mencoba:',
     ['山下公園の近くに住めるものなら、住んでみたいです。',
      '山下公園の近くに住めるものを、住んでみたいです。',
      '山下公園の近くに住めるばかりに、住んでみたいです。'],
     '山下公園の近くに住めるものなら、住んでみたいです。', ['mono-nara']),
    ('L04', S4, ['K2'], 'Peringatan badai keluar dan kamu sangat mencemaskan keluarga:',
     ['暴風の警報が出て、かぞくが心配でなりません。',
      '暴風の警報が出て、かぞくが心配とのことです。',
      '暴風の警報が出て、かぞくが心配というものです。'],
     '暴風の警報が出て、かぞくが心配でなりません。', ['te-naranai']),
    ('L04', S4, ['K2'], 'Ceritakan bahwa situs purbakala tua ditemukan setelah survei panjang:',
     ['長い調査のすえに、古い遺跡を見つけました。',
      '長い調査のあまり、古い遺跡を見つけました。',
      '長い調査のかぎりに、古い遺跡を見つけました。'],
     '長い調査のすえに、古い遺跡を見つけました。', ['sue-ni']),
    ('L04', S4, ['K3'], 'Ceritakan bahwa kamu terus merapikan kamar setiap hari tanpa libur:',
     ['毎日休むことなく、部屋の整理を続けます。',
      '毎日休むきり、部屋の整理を続けます。',
      '毎日休むばかりに、部屋の整理を続けます。'],
     '毎日休むことなく、部屋の整理を続けます。', ['koto-naku']),
    ('L04', S5, ['K3'], 'Karena kerugiannya terlalu besar, jelaskan rencana terpaksa dicabut:',
     ['損失が大きくて、計画を撤回せざるをえません。',
      '損失が大きくて、計画を撤回してやみません。',
      '損失が大きくて、計画を撤回するとみえます。'],
     '損失が大きくて、計画を撤回せざるをえません。', ['zaru-wo-enai']),
    ('L04', S5, ['K3'], 'Jelaskan bahwa usulan ini menguntungkan tidak hanya perusahaan, melainkan juga daerah:',
     ['この提案は会社のみならず、地域にも利益があります。',
      'この提案は会社をかぎりに、地域にも利益があります。',
      'この提案は会社をとおして、地域にも利益があります。'],
     'この提案は会社のみならず、地域にも利益があります。', ['nomi-narazu']),
    ('L09', S5, ['K2'], 'Lengkapi: dimulai dari Yokohama, jalur kereta wilayah ibu kota meluas.',
     ('横浜', '、首都圏の路線が拡大しました。', ['をかわきりに', 'にかぎらず', 'をとわず']),
     'をかわきりに', ['wo-kawakiri-ni']),
    ('L04', S6, ['K2'], 'Sampaikan kabar resmi bahwa buku terbitan baru akan keluar tahun depan:',
     ['新刊は来年出るとのことです。',
      '新刊は来年出るかぎりです。',
      '新刊は来年出るしだいです。'],
     '新刊は来年出るとのことです。', ['to-no-koto-da']),
    ('L04', S6, ['K3'], 'Ungkapkan bahwa justru setelah meninggalkan kampung halaman, kamu paham pentingnya keluarga:',
     ['故郷をはなれてこそ、かぞくが大切だと分かります。',
      '故郷をはなれることなく、かぞくが大切だと分かります。',
      '故郷をはなれたきり、かぞくが大切だと分かります。'],
     '故郷をはなれてこそ、かぞくが大切だと分かります。', ['te-koso']),
    ('L07', S6, ['K2'], 'Tulis saat merayakan penghargaan bersama: Bisa merayakan bersama semua orang, sungguh sangat bahagia.',
     ['受賞を皆で祝うことができてうれしいかぎりです',
      '受賞を皆で祝うことができて嬉しいかぎりです',
      '受賞を皆で祝うことができてうれしい限りです',
      '受賞を皆で祝うことができて嬉しい限りです',
      '受賞をみんなで祝うことができてうれしいかぎりです',
      '受賞をみんなで祝うことができて嬉しいかぎりです',
      '受賞をみんなで祝うことができてうれしい限りです',
      '受賞をみんなで祝うことができて嬉しい限りです',
      'じゅしょうをみんなでいわうことができてうれしいかぎりです'],
     None, ['kagiri-da']),
    ('L07', S6, ['K3'], 'Tulis sebelum berangkat ke Tokyo: Mulai hari ini sebagai hari terakhir, pekerjaan di Yokohama berakhir.',
     ['今日をかぎりに横浜の仕事は終わりです',
      '今日を限りに横浜の仕事は終わりです',
      'きょうをかぎりによこはまのしごとはおわりです',
      '今日をかぎりに横浜の仕事を終えます',
      '今日を限りに横浜の仕事を終えます',
      'きょうをかぎりによこはまのしごとをおえます',
      '今日をかぎりに横浜の仕事をやめます',
      '今日を限りに横浜の仕事をやめます',
      'きょうをかぎりによこはまのしごとをやめます',
      '今日をかぎりに横浜の仕事が終わります',
      '今日を限りに横浜の仕事が終わります',
      'きょうをかぎりによこはまのしごとがおわります'],
     None, ['wo-kagiri-ni']),
]

PROMPTS_EN = {
    'Ceritakan bahwa Yokohama berubah besar berawal dari perdagangan:':
        'Say that Yokohama changed greatly starting with trade:',
    'Sebelum menandatangani kontrak resmi, jelaskan kamu mempertimbangkan isinya baik-baik:':
        'Before signing an official contract, explain you consider its contents carefully:',
    'Beri tahu teman bahwa Pecinan Chukagai selalu ramai tanpa memandang cuaca:':
        'Tell your friend that Chinatown is always lively regardless of the weather:',
    'Puji aroma kedai di Pecinan yang memang sesuai reputasi autentiknya:':
        'Praise the aroma of a Chinatown shop that lives up to its authentic reputation:',
    'Jelaskan bahwa justru karena Gudang Bata Merah bersejarah, banyak turis datang:':
        'Explain that precisely because the Red Brick Warehouse is historic, many tourists visit:',
    'Kagumi Gudang Bata Merah yang dilihat dari bangunannya saja sudah seperti seni:':
        'Admire the Red Brick Warehouse, whose building alone looks like art:',
    'Di kantor, jelaskan kamu menyusun rencana baru dengan menimbang pengalaman gagal:':
        'At the office, explain you build a new plan based on past failed experiences:',
    'Lengkapi: dukungan kantor dilanjutkan berdasarkan kontrak kerja sama.':
        'Complete: office support continues based on the partnership contract.',
    'Ingatkan teman bahwa tidak berarti asal harganya murah pasti bagus:':
        'Remind your friend that cheap does not necessarily mean good:',
    'Sampaikan keinginan: kalau memang bisa tinggal dekat Taman Yamashita, ingin mencoba:':
        'Express a wish: if it were possible to live near Yamashita Park, you would love to:',
    'Peringatan badai keluar dan kamu sangat mencemaskan keluarga:':
        'A storm warning came out and you are deeply worried about your family:',
    'Ceritakan bahwa situs purbakala tua ditemukan setelah survei panjang:':
        'Say that old ruins were discovered after a long survey:',
    'Ceritakan bahwa kamu terus merapikan kamar setiap hari tanpa libur:':
        'Say that you kept tidying your room every day without missing a day:',
    'Karena kerugiannya terlalu besar, jelaskan rencana terpaksa dicabut:':
        'Because the losses are too big, explain the plan must be withdrawn:',
    'Jelaskan bahwa usulan ini menguntungkan tidak hanya perusahaan, melainkan juga daerah:':
        'Explain that this proposal benefits not only the company, but also the region:',
    'Lengkapi: dimulai dari Yokohama, jalur kereta wilayah ibu kota meluas.':
        'Complete: starting from Yokohama, the capital-area rail lines expanded.',
    'Sampaikan kabar resmi bahwa buku terbitan baru akan keluar tahun depan:':
        'Share the official word that the new book will be released next year:',
    'Ungkapkan bahwa justru setelah meninggalkan kampung halaman, kamu paham pentingnya keluarga:':
        'Express that only after leaving your hometown did you realize how vital family is:',
    'Tulis saat merayakan penghargaan bersama: Bisa merayakan bersama semua orang, sungguh sangat bahagia.':
        'Write while celebrating an award together: Being able to celebrate with everyone makes me deeply happy.',
    'Tulis sebelum berangkat ke Tokyo: Mulai hari ini sebagai hari terakhir, pekerjaan di Yokohama berakhir.':
        'Write before leaving for Tokyo: Effective today, my work in Yokohama comes to an end.',
}


def build_ticket_tokyo(kamus):
    return build_ticket(kamus, SPEC, LIMIT, 'tt', TICKET_ID, 'yokohama', 'tokyo', TICKET_PASS_SCORE,
                        text('Tes Tiket Yokohama → Tokyo', 'Yokohama → Tokyo Ticket Test'),
                        text('Hari Terakhir di Yokohama sebelum Pindah ke Tokyo',
                             'Last Day in Yokohama before Moving to Tokyo'),
                        prompts_en=PROMPTS_EN)
