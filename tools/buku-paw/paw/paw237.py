from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-237',
    series='Tokyo · Tahap 11 · Perubahan zaman',
    goals=[
        'menyatakan kejadian mendadak yang datang tepat saat beraksi memakai 〜ところへ',
        'menyatakan usaha yang tetap percuma ("kalaupun sudah ...") memakai Vたところで',
        'mengenal kosakata stagnasi, arsitektur, pemulihan, dan penataan ulang kota',
        'membaca dan menulis 5 kanji N2: 停 滞 衰 復 築',
    ],
    warmup=[
        fill('上昇のじゅんびは早いにこしたことはありません', 'にこしたことはありません', lead='Lengkapi:', hint='paling baik'),
        fill('飛躍の計画を書いているところを、社長にみられました', 'ところを', lead='Lengkapi:', hint='tepat saat'),
        fill('心はいつも穏やかであるにこしたことはありません', 'にこしたことはありません', lead='Lengkapi:', hint='paling bagus'),
    ],
    vocab=[
        ('Stagnasi dan perkembangan', ['teitai', 'suitai', 'hatten', 'todokooru', 'yuruyaka', 'otoroeru']),
        ('Arsitektur dan pemulihan kota', ['fukkou', 'kenchiku', 'saiken', 'toshin', 'saikaihatsu', 'machinami', 'kaichiku']),
    ],
    trace=['toshin', 'saiken'],
    spell=['fukkou', 'hatten'],
    patterns=[
        Pattern(
            'tokoro-e',
            '〜ところへ: tepat saat ..., mendadak datang ...',
            'V(kamus / ている / た) + ところへ + kejadian yang tiba',
            examples=['衰退の原因を相談しているところへ、社長が来ました', '新宿へ出るところへ、雨がふりだしました'],
            body='Pola *〜ところへ* dipakai ketika seseorang tepat akan, sedang, atau baru saja melakukan sesuatu, lalu hal lain (orang, kabar, atau cuaca) tiba-tiba datang pada saat yang sama. Kejadian kedua biasanya di luar dugaan.',
            tips=[
                'Berbeda dari ところを (dilihat/dibantu), ところへ selalu diikuti sesuatu yang "datang menuju" pembicara (来ました, 届きました, ふりだしました).',
                'Pola ini bisa dipakai untuk kejutan kurang enak (hujan turun) maupun kabar baik (berita perkembangan tiba).',
            ],
            exercise=[
                fill('衰退の原因を相談しているところへ、社長が来ました', 'ところへ', hint='tepat saat'),
                order('新宿へ出るところへ、雨がふりだしました', ['新宿へ', '出るところへ、', '雨が', 'ふりだしました']),
                write('Tulis: "Tepat saat mau berangkat ke Shinjuku, hujan tiba-tiba turun."', '新宿へ出るところへ、雨がふりだしました'),
            ],
        ),
        Pattern(
            'tokoro-de',
            'Vたところで: kalaupun sudah ..., tetap percuma',
            'V(た) + ところで + hasil negatif / tidak berubah',
            examples=['停滞を批判したところで、復興ははじまりません', '今から心配したところで、けっかはかわりません'],
            body='Pola *Vたところで* mengungkapkan penilaian bahwa meskipun aksi V dilakukan, hasilnya tetap tidak berubah atau tidak sepadan. Bagian belakang hampir selalu berupa kalimat negatif atau ungkapan pesimistis.',
            tips=[
                'Cukup pakai bentuk lampau V(た) lalu ところで (心配したところで, 批判したところで, まったところで).',
                'Jangan gunakan dengan hasil positif di belakangnya; polanya mirip dengan ても, tetapi jauh lebih menekankan kesan sia-sia.',
            ],
            exercise=[
                fill('停滞を批判したところで、復興ははじまりません', 'ところで', hint='kalaupun sudah'),
                order('今から心配したところで、けっかはかわりません', ['今から', '心配した', 'ところで、', 'けっかはかわりません']),
                write('Tulis: "Kalaupun cemas dari sekarang, hasilnya tidak akan berubah."', '今から心配したところで、けっかはかわりません'),
            ],
        ),
    ],
    kanji_words={
        '停': [('停滞', 'ていたい', 'stagnasi')],
        '滞': [('停滞', 'ていたい', 'stagnasi')],
        '衰': [('衰退', 'すいたい', 'kemunduran')],
        '復': [('復興', 'ふっこう', 'kebangkitan, pemulihan')],
        '築': [('建築', 'けんちく', 'arsitektur')],
    },
    dialog={
        'title': 'Kabar perkembangan di tengah diskusi',
        'intro': 'Sambil melihat pameran foto perubahan arsitektur kota, Tanaka dan Rina bercerita tentang momen mendadak di kantor dan sikap realistis menghadapi masalah.',
        'lines': [
            ('Rina', '新宿へ出るところへ、雨がふりだしました'),
            ('Tanaka', '衰退の原因を相談しているところへ、社長が来ました'),
            ('Rina', '停滞を心配しているところへ、発展のニュースが届きました'),
            ('Tanaka', '停滞を批判したところで、復興ははじまりません'),
            ('Rina', '新しい計画をまったところで、問題は解決しません'),
        ],
        'questions': [
            ask('Kabar apa yang datang saat Rina sedang mencemaskan stagnasi?', 'Kabar perkembangan tiba (停滞を心配しているところへ、発展のニュースが届きました).'),
            ask('Apa pendapat Rina jika hanya menunggu rencana baru?', 'Masalah tidak akan terselesaikan (新しい計画をまったところで、問題は解決しません).'),
        ],
    },
    culture=[
        (
            'Museum Arsitektur Terbuka Edo-Tokyo di Koganei',
            'Di sisi barat 東京, taman Koganei menyimpan puluhan 建築 bersejarah dari zaman Edo hingga awal abad ke-20 yang dipindahkan dan dipulihkan. Pengunjung bisa menyusuri deretan toko kayu, pemandian umum, dan rumah tua secara langsung.',
        ),
        (
            'Sejarah panjang 復興 kota Tokyo',
            'Sepanjang sejarah modern, 東京 berkali-kali bangkit dari kehancuran besar seperti Gempa Kanto 1923 dan Perang Dunia II. Setiap masa 復興 melahirkan penataan jalan raya, jembatan, dan deretan stasiun baru yang membentuk wajah kota kini.',
        ),
    ],
    final=[
        read('停滞を心配しているところへ、発展のニュースが届きました'),
        read('新しい計画をまったところで、問題は解決しません'),
        write('Tulis: "Kalaupun mengkritik stagnasi, kebangkitan tidak akan mulai."', '停滞を批判したところで、復興ははじまりません'),
        kanji_write(('ていたい', '停滞'), ('すいたい', '衰退'), ('ふっこう', '復興'), ('けんちく', '建築')),
    ],
    can=[
        'menyatakan kejadian yang datang tepat saat beraksi memakai 〜ところへ',
        'menyatakan suatu tindakan tetap tidak mengubah hasil memakai Vたところで',
        'membaca dan menulis kanji 停 滞 衰 復 築',
    ],
)
