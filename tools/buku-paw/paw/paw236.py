from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-236',
    series='Tokyo · Tahap 10 · Opini kritis',
    goals=[
        'memberi saran bijak ("paling aman / terbaik adalah ...") memakai 〜にこしたことはない',
        'mengungkapkan "padahal sedang ..." atau "tepat saat ..." memakai 〜ところを',
        'mengenal kosakata sikap tenang, reaksi, dan inovasi perubahan zaman',
        'membaca dan menulis 5 kanji N2: 鋭 鈍 穏 革 躍',
    ],
    warmup=[
        fill('高いものがいつも本物だともかぎりません', 'ともかぎりません', lead='Lengkapi:', hint='belum tentu'),
        fill('仮説に矛盾がでないともかぎりません', 'ないともかぎりません', lead='Lengkapi:', hint='bukan tidak mungkin'),
        fill('値段が明日からあがらないともかぎりません', 'ないともかぎりません', lead='Lengkapi:', hint='bukan tidak mungkin'),
    ],
    vocab=[
        ('Sikap dan tingkat perubahan', ['nibui', 'odayaka', 'joushou', 'kakujitsu', 'hannou', 'teika']),
        ('Inovasi dan perkembangan zaman', ['kakushin', 'hiyaku', 'gendai', 'henkaku', 'kindai', 'hensen']),
    ],
    trace=['nibui', 'teika'],
    spell=['gendai', 'hiyaku'],
    patterns=[
        Pattern(
            'ni-kosu-koto-wa-nai',
            '〜にこしたことはない: paling baik memang ...',
            'V(kamus) / いA / なA・N(である) + にこしたことはない',
            examples=['心はいつも穏やかであるにこしたことはありません', '上昇のじゅんびは早いにこしたことはありません'],
            body='Pola *〜にこしたことはない* secara harfiah berarti "tidak ada yang melampaui hal itu". Kamu memakainya untuk memberi saran bijak berdasarkan akal sehat bahwa pilihan tersebut memang paling aman atau paling ideal.',
            tips=[
                'Kata sifat い menempel langsung (早いにこしたことはありません), sedangkan kata sifat な memakai である atau な/polos (穏やかであるにこしたことはありません).',
                'Lebih halus daripada keharusan keras; artinya "kalau tidak pun mungkin masih bisa, tapi jelas jauh lebih baik begini".',
            ],
            exercise=[
                fill('心はいつも穏やかであるにこしたことはありません', 'にこしたことはありません', hint='paling bagus memang'),
                order('上昇のじゅんびは早いにこしたことはありません', ['上昇の', 'じゅんびは', '早い', 'にこしたことはありません']),
                write('Tulis: "Persiapan menghadapi kenaikan paling baik sejak awal."', '上昇のじゅんびは早いにこしたことはありません'),
            ],
        ),
        Pattern(
            'tokoro-wo',
            '〜ところを: padahal sedang / tepat saat ...',
            'V(ている) / いA + ところを + kejadian / ucapan terima kasih',
            examples=['現代の革新をしらべているところを、先生にたすけてもらいました', '飛躍の計画を書いているところを、社長にみられました'],
            body='Pola *〜ところを* punya dua suasana utama. Pertama, menyapa atau berterima kasih/minta maaf karena mengganggu ("padahal sedang sibuk"). Kedua, tepat saat melakukan sesuatu, ada orang lain yang melihat, menolong, atau memergoki.',
            tips=[
                'Untuk kejadian tepat saat berlangsung, gunakan V(ている)ところを lalu diikuti kata kerja seperti みられました atau たすけてもらいました.',
                'Ungkapan salam bisnis お忙しいところを sangat lazim dipakai sebelum ありがとうございました.',
            ],
            exercise=[
                fill('現代の革新をしらべているところを、先生にたすけてもらいました', 'ところを', hint='tepat saat'),
                order('飛躍の計画を書いているところを、社長にみられました', ['飛躍の計画を', '書いている', 'ところを、', '社長にみられました']),
                write('Tulis: "Tepat saat menulis rencana lompatan besar, bos melihatnya."', '飛躍の計画を書いているところを、社長にみられました'),
            ],
        ),
    ],
    kanji_words={
        '鋭': [('鋭い', 'するどい', 'tajam')],
        '鈍': [('鈍い', 'にぶい', 'tumpul, lamban')],
        '穏': [('穏やか', 'おだやか', 'tenang, damai')],
        '革': [('革新', 'かくしん', 'inovasi, pembaruan')],
        '躍': [('飛躍', 'ひやく', 'lompatan besar')],
    },
    dialog={
        'title': 'Menyambut tamu riset di Marunouchi',
        'intro': 'Seusai presentasi singkat tentang inovasi modern di Marunouchi, Rina menyambut Tanaka dan mereka bertukar saran tentang persiapan serta pengalaman dibantu guru.',
        'lines': [
            ('Rina', 'お忙しいところを、まるのうちまで来てくださりありがとうございました'),
            ('Tanaka', 'しゅちょうの根拠はかくじつであるにこしたことはありません'),
            ('Rina', '現代の革新をしらべているところを、先生にたすけてもらいました'),
            ('Tanaka', '飛躍の計画を書いているところを、社長にみられました'),
            ('Rina', '心はいつも穏やかであるにこしたことはありません'),
        ],
        'questions': [
            ask('Apa ucapan terima kasih Rina kepada Tanaka di awal percakapan?', 'Terima kasih sudah datang ke Marunouchi padahal sedang sibuk (お忙しいところを、まるのうちまで来てくださりありがとうございました).'),
            ask('Siapa yang melihat Tanaka saat menulis rencana lompatan besar?', 'Direktur atau bosnya (飛躍の計画を書いているところを、社長にみられました).'),
        ],
    },
    culture=[
        (
            'Museum sains Miraikan di Odaiba',
            'Di pulau reklamasi Odaiba, Teluk 東京, Museum Nasional Ilmu Pengetahuan dan Inovasi (Miraikan) menampilkan pameran robotika, bumi, dan antariksa. Tempat ini mengajak pengunjung dari berbagai usia mengenal 革新 teknologi 現代.',
        ),
        (
            'Salam sopan お忙しいところを di dunia kerja',
            'Dalam pertemuan kantor di 東京, frasa pembuka お忙しいところを menunjukkan penghargaan tulus atas waktu lawan bicara. Ungkapan ini kerap muncul saat memulai rapat, wawancara, maupun pidato ucapan terima kasih.',
        ),
    ],
    final=[
        read('しゅちょうの根拠はかくじつであるにこしたことはありません'),
        read('お忙しいところを、まるのうちまで来てくださりありがとうございました'),
        write('Tulis: "Hati paling bagus memang selalu tenang dan damai."', '心はいつも穏やかであるにこしたことはありません'),
        kanji_write(('するどい', '鋭い'), ('にぶい', '鈍い'), ('おだやか', '穏やか'), ('かくしん', '革新'), ('ひやく', '飛躍')),
    ],
    can=[
        'memberi saran bijak tentang pilihan terbaik memakai 〜にこしたことはない',
        'mengungkapkan "padahal sedang" atau "tepat saat" memakai 〜ところを',
        'membaca dan menulis kanji 鋭 鈍 穏 革 躍',
    ],
)
