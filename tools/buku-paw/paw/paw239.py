from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-239',
    series='Tokyo · Tahap 12 · Puncak Tokyo',
    goals=[
        'menekankan kontras kuat ("memang A, sama sekali tidak B") memakai 〜こそすれ',
        'menandai batas akhir atau cara resmi dalam pengumuman memakai Nをもって',
        'mengenal kosakata bimbingan, keyakinan, kelulusan, dan sertifikasi',
        'membaca dan menulis 5 kanji N2: 克 導 訓 卒 修',
    ],
    warmup=[
        fill('忍耐することなしに、大きなせいこうはできません', 'ことなしに', lead='Lengkapi:', hint='tanpa bersabar'),
        fill('栄誉のみを望むのは、良いことではありません', 'のみを', lead='Lengkapi:', hint='hanya semata'),
        fill('大きなしれんは、忍耐のみでは克服できません', 'のみでは', lead='Lengkapi:', hint='hanya dengan'),
    ],
    vocab=[
        ('Bimbingan dan ketekunan', ['shidou', 'shinnen', 'jitsuryoku', 'shinkoku', 'jogen', 'namakeru']),
        ('Kelulusan dan sertifikasi', ['sotsugyou', 'shuuryou', 'shikaku', 'katsuyaku', 'shutoku', 'sotsugyoushiki', 'kentei']),
    ],
    trace=['jogen', 'shidou'],
    spell=['shikaku', 'kentei'],
    patterns=[
        Pattern(
            'koso-sure',
            '〜こそすれ: memang A, takkan pernah B',
            'V(akar ます) / N(kata kerja する) + こそすれ + kalimat negatif',
            examples=['しれんにたえこそすれ、あきらめることはありません', '指導を期待こそすれ、批判することはありません'],
            body='Pola *〜こそすれ* menekankan pertentangan tajam untuk menepis dugaan salah: pembicara memang melakukan A, tetapi sama sekali tidak akan melakukan B. Gaya bahasanya tegas, resmi, dan bernuansa tekad kuat.',
            tips=[
                'Untuk kata kerja する, hilangkan する lalu tempelkan こそすれ (期待こそすれ, かくごこそすれ). Kata kerja biasa memakai akar ます (たえこそすれ).',
                'Bagian belakang selalu mengandung penyangkalan tegas, paling sering ことはありません.',
            ],
            exercise=[
                fill('しれんにたえこそすれ、あきらめることはありません', 'こそすれ', hint='memang bertahan, tapi'),
                order('指導を期待こそすれ、批判することはありません', ['指導を', '期待こそすれ、', '批判することは', 'ありません']),
                write('Tulis: "Saya justru mengharapkan bimbingan, takkan mengkritik."', '指導を期待こそすれ、批判することはありません'),
            ],
        ),
        Pattern(
            'wo-motte',
            'Nをもって: dengan / terhitung N (resmi)',
            'N(waktu akhir / dokumen / cara) + をもって + pengumuman resmi',
            examples=['この署名をもって、資格の取得をみとめます', '今日をもって、東京の講義を修了します'],
            body='Pola *Nをもって* adalah ungkapan sangat resmi untuk pengumuman, upacara, dan dokumen. Jika N berupa waktu atau momen (今日, 卒業), artinya "terhitung sejak/berakhir pada N"; jika N berupa tanda atau cara (署名), artinya "dengan perantara N".',
            tips=[
                'Sering dipakai dalam penutupan acara atau kelas, seperti 今日をもって dan 卒業をもって.',
                'Hindari memakai をもって untuk percakapan santai; gunakan で atau から saat berbicara akrab dengan teman.',
            ],
            exercise=[
                fill('この署名をもって、資格の取得をみとめます', 'をもって', hint='dengan tanda tangan ini'),
                order('今日をもって、東京の講義を修了します', ['今日をもって、', '東京の講義を', '修了します']),
                write('Tulis: "Terhitung hari ini, kuliah di Tokyo resmi berakhir."', '今日をもって、東京の講義を修了します'),
            ],
        ),
    ],
    kanji_words={
        '克': [('克服', 'こくふく', 'mengatasi kesulitan')],
        '導': [('指導', 'しどう', 'bimbingan')],
        '訓': [('訓練', 'くんれん', 'latihan (darurat)')],
        '卒': [('卒業', 'そつぎょう', 'kelulusan')],
        '修': [('修理', 'しゅうり', 'perbaikan, reparasi')],
    },
    dialog={
        'title': 'Hari penutupan kelas di Tokyo',
        'intro': 'Di aula kampus menjelang penyerahan sertifikat, Rina dan Tanaka mendengarkan pengumuman penutupan kuliah sekaligus mengenang tekad mereka selama belajar.',
        'lines': [
            ('Rina', '深刻な問題をかくごこそすれ、逃げることはありません'),
            ('Tanaka', '指導を期待こそすれ、批判することはありません'),
            ('Rina', '今日をもって、東京の講義を修了します'),
            ('Tanaka', '卒業をもって、大学の勉強が終わります'),
            ('Rina', 'この署名をもって、資格の取得をみとめます'),
        ],
        'questions': [
            ask('Bagaimana sikap Rina terhadap masalah yang serius?', 'Ia siap menghadapinya dan tidak akan lari (深刻な問題をかくごこそすれ、逃げることはありません).'),
            ask('Dengan apa perolehan sertifikasi diakui secara resmi?', 'Dengan tanda tangan tersebut (この署名をもって、資格の取得をみとめます).'),
        ],
    },
    culture=[
        (
            'Musim upacara 卒業 bulan Maret di Tokyo',
            'Tahun ajaran Jepang berakhir pada Maret, tepat menjelang mekarnya 桜. Halaman universitas dan aula di 東京 ramai oleh lulusan yang mengenakan setelan jas atau *hakama* tradisional sambil bertukar foto dan ucapan terima kasih.',
        ),
        (
            'Pengumuman resmi penutupan dengan をもって',
            'Saat pameran museum berakhir, layanan toko ditutup, atau upacara resmi selesai, panitia di 東京 lazim memakai frasa 今日をもって atau 卒業をもって. Ungkapan ini memberi kesan khidmat dan menegaskan batas waktu yang jelas.',
        ),
    ],
    final=[
        read('深刻な問題をかくごこそすれ、逃げることはありません'),
        read('卒業をもって、大学の勉強が終わります'),
        write('Tulis: "Dengan kelulusan ini, kuliah di universitas pun berakhir."', '卒業をもって、大学の勉強が終わります'),
        kanji_write(('こくふく', '克服'), ('しどう', '指導'), ('そつぎょう', '卒業'), ('しゅうり', '修理')),
    ],
    can=[
        'menekankan kontras tegas "memang A, takkan B" memakai 〜こそすれ',
        'menggunakan dan memahami penanda batas akhir resmi Nをもって',
        'membaca dan menulis kanji 克 導 訓 卒 修',
    ],
)
