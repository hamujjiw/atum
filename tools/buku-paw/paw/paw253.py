from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-253',
    series='Sendai · Tahap 7 · Geologi & Kriya',
    goals=[
        'menyatakan tindakan yang terus dipertahankan sampai tuntas memakai V(ます)とおす',
        'menyatakan kegiatan yang sengaja dikerjakan telah selesai seluruhnya memakai V(ます)おえる',
        'mengenal kosakata tambang mineral, kekerasan air, kekenduran, dan keseragaman',
        'membaca dan menulis 5 kanji N2: 鉱 粗 軟 硬 緩',
    ],
    warmup=[
        fill('職人にしてはじめて、この絹織物がつくれます', 'にしてはじめて', lead='Lengkapi:', hint='hanya ... yang bisa'),
        fill('蔵王で毎日雪がふってはかないません', 'てはかないません', lead='Lengkapi:', hint='tak sanggup kalau'),
        fill('山の道で熊にあってはかないません', 'てはかないません', lead='Lengkapi:', hint='tak sanggup kalau'),
    ],
    vocab=[
        ('Mineral dan air', ['kouzan', 'kouseki', 'koubutsu', 'kousen', 'nansui', 'kousui', 'koudo']),
        ('Tekstur dan rata', ['arai-coarse', 'yurumu', 'yurumeru', 'yurui', 'kintou', 'kinitsu']),
    ],
    trace=['kouzan', 'nansui'],
    spell=['kousen', 'kintou'],
    patterns=[
        Pattern(
            'toosu',
            'V(ます)とおす: terus melakukan sampai tuntas',
            'V(akar ます) + とおす (sopan lampau: とおしました)',
            examples=['職人は最後まで仕事をやりとおしました', '鉱物の長い本をよみとおしました'],
            body='Kata kerja majemuk *Vとおす* menekankan bahwa pelaku *terus mengerjakan atau mempertahankan sesuatu sampai akhir tanpa berhenti*, meski membutuhkan tenaga, kesabaran, atau waktu yang panjang. Pola ini cocok untuk tugas berat maupun prinsip hidup.',
            tips=[
                'Gunakan akar ます: やりとおしました ("menuntaskan"), よみとおしました ("membaca sampai tamat"), まもりとおしました ("tetap menjaga").',
                'Beda dengan おえる, akhiran とおす menonjolkan kegigihan dan tekad agar tidak menyerah di tengah jalan.',
            ],
            exercise=[
                fill('職人は最後まで仕事をやりとおしました', 'とおしました', hint='sampai tuntas'),
                order('鉱物の長い本をよみとおしました', ['鉱物の', '長い本を', 'よみとおしました']),
                write('Tulis: "Saya membaca buku panjang mineral sampai tamat."', '鉱物の長い本をよみとおしました'),
            ],
        ),
        Pattern(
            'oeru',
            'V(ます)おえる: selesai mengerjakan seluruhnya',
            'V(akar ます) + おえる (sopan lampau: おえました)',
            examples=['鉱石の硬度をはかりおえました', '鉱泉の報告をかきおえました'],
            body='Kata kerja majemuk *Vおえる* menyatakan bahwa suatu kegiatan yang *sengaja dikerjakan* (seperti mengukur, menulis laporan, atau membaca) telah *selesai seluruhnya*. Gayanya sedikit lebih rapi dan tertulis dibanding bentuk selesai sehari-hari.',
            tips=[
                'おえる dipakai untuk aksi yang bisa dikendalikan pelaku (はかりおえました, かきおえました, よみおえました), bukan fenomena alam.',
                'Cocok dipakai untuk laporan tugas, penelitian, atau checklist pekerjaan yang sudah rampung.',
            ],
            exercise=[
                fill('鉱石の硬度をはかりおえました', 'おえました', hint='selesai mengerjakan'),
                order('鉱泉の報告をかきおえました', ['鉱泉の', '報告を', 'かきおえました']),
                write('Tulis: "Saya selesai menulis laporan mata air mineral."', '鉱泉の報告をかきおえました'),
            ],
        ),
    ],
    kanji_words={
        '鉱': [('鉱山', 'こうざん', 'tambang mineral')],
        '粗': [('粗い', 'あらい', 'kasar teksturnya')],
        '軟': [('軟水', 'なんすい', 'air lunak')],
        '硬': [('硬水', 'こうすい', 'air sadah')],
        '緩': [('緩む', 'ゆるむ', 'mengendur')],
    },
    dialog={
        'title': 'Meneliti batuan dan mata air mineral',
        'intro': 'Di ruang pamer geologi dekat kaki Zao, Rina dan Tanaka saling memberi kabar tentang tugas membaca buku mineral serta laporan pengukuran bijih dan mata air.',
        'lines': [
            ('Rina', '鉱物の長い本をよみとおしました'),
            ('Tanaka', '職人は最後まで仕事をやりとおしました'),
            ('Rina', '鉱石の硬度をはかりおえました'),
            ('Tanaka', '鉱泉の報告をかきおえました'),
            ('Rina', '鉱山の資料をよみおえました'),
        ],
        'questions': [
            ask('Apa yang berhasil diselesaikan Rina sampai tamat?', 'Membaca buku panjang tentang mineral sampai tamat (鉱物の長い本をよみとおしました).'),
            ask('Dua tugas apa yang sudah rampung dikerjakan terkait mineral dan mata air?', 'Rina selesai mengukur kekerasan bijih serta membaca bahan tambang, dan Tanaka selesai menulis laporan mata air mineral.'),
        ],
    },
    culture=[
        (
            'Air lunak Tohoku untuk teh dan sake',
            'Sebagian besar sumber air di pegunungan Tohoku tergolong *nansui* (air lunak) dengan kadar mineral rendah. Sifat air yang lembut ini sangat cocok untuk menyeduh teh hijau, memasak nasi pulen, serta membuat kaldu dan sake halus.',
        ),
        (
            'Onsen alami di pinggiran Sendai',
            'Aktivitas vulkanik pegunungan sekitar Sendai menghadirkan dua kota *onsen* terkenal: Akiu Onsen yang bersejarah lebih dari seribu tahun dan Sakunami Onsen di lembah Sungai Hirose. Keduanya kaya mata air mineral hangat pelepas lelah.',
        ),
    ],
    final=[
        read('彼は自分の意見をまもりとおしました'),
        read('鉱山の資料をよみおえました'),
        write('Tulis: "Perajin menuntaskan pekerjaannya sampai akhir."', '職人は最後まで仕事をやりとおしました'),
        kanji_write(('こうざん', '鉱山'), ('あらい', '粗い'), ('なんすい', '軟水'), ('こうすい', '硬水'), ('ゆるむ', '緩む')),
    ],
    can=[
        'menyatakan tindakan yang dipertahankan sampai tuntas memakai V(ます)とおす',
        'menyatakan kegiatan terencana yang selesai seluruhnya memakai V(ます)おえる',
        'membaca dan menulis kanji 鉱 粗 軟 硬 緩',
    ],
)
