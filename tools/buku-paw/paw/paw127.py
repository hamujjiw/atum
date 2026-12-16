from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-127',
    series='Kyoto · Tahap 4 · Upacara teh',
    goals=[
        'menyatakan perubahan yang terjadi bersamaan dengan perubahan lain memakai V(kamus)／Nにつれて',
        'menyebut rentang waktu atau lokasi secara umum dengan N1からN2にかけて',
        'mengenal kosakata musim gugur momiji dan bulan November di Kyoto',
        'membaca dan menulis 5 kanji N3: 紅 工 季 節 情',
    ],
    warmup=[
        fill('飲まないことにはまっちゃの味は分かりません', 'ことには', lead='Lengkapi:', hint='kalau tidak'),
        fill('時間さえあれば毎日習います', 'さえ', lead='Lengkapi:', hint='asal ... saja'),
        fill('お茶さえあれば幸せです', '幸せ', lead='Lengkapi:', hint='bahagia'),
    ],
    vocab=[
        ('Musim gugur di Kyoto', ['momiji', 'akaku-narimasu', 'kouyou', 'juuichigatsu']),
        ('Keadaan jalan', ['kouji']),
    ],
    trace=['momiji', 'kouji'],
    spell=['kouyou', 'juuichigatsu'],
    patterns=[
        Pattern(
            'ni-tsurete',
            'V(kamus)／Nにつれて: seiring berubahnya ..., ikut berubah ...',
            'V(kamus perubahan) / N + につれて + perubahan searah',
            examples=['寒くなるにつれてもみじが赤くなります', 'すずしくなるにつれて山が赤くなります'],
            body='Gunakan *につれて* ketika perubahan di bagian depan secara alami membawa perubahan bertahap di bagian belakang ("seiring udara makin dingin, daun momiji makin merah").',
            tips=[
                'Kedua bagian harus menggambarkan perubahan bertahap satu arah (seperti 寒くなる → 赤くなります, 増える → 大きくなりました).',
            ],
            exercise=[
                fill('寒くなるにつれてもみじが赤くなります', 'につれて', hint='seiring'),
                order('れんしゅうが増えるにつれて上手になります', ['れんしゅうが', '増えるにつれて', '上手に', 'なります']),
                write('Tulis: "Seiring penduduk bertambah, kotanya makin besar."', '人口が増えるにつれて町が大きくなりました'),
            ],
        ),
        Pattern(
            'ni-kakete',
            'N1からN2にかけて: dari N1 sampai sekitar N2',
            'N1 + から + N2 + にかけて',
            examples=['秋から十一月にかけて紅葉がきれいです', '午前から昼にかけて雨が降ったそうです'],
            body='Pakai *N1からN2にかけて* untuk menyebut bentang waktu atau wilayah yang batasnya tidak persis kaku ("dari awal musim gugur sampai November", "dari stasiun sampai sekitar kuil").',
            tips=[
                'Bedakan N1からN2まで (batas awal-akhir yang persis, seperti jam 9 sampai jam 5) dengan N1からN2にかけて (rentang yang mengalir/kira-kira).',
            ],
            exercise=[
                fill('秋から十一月にかけて紅葉がきれいです', 'にかけて', hint='sampai sekitar'),
                order('午前から昼にかけて雨が降ったそうです', ['午前から', '昼にかけて', '雨が', '降ったそうです']),
                write('Tulis: "Ada pekerjaan konstruksi dari stasiun sampai kuil."', '駅からお寺にかけて工事があります'),
            ],
        ),
    ],
    kanji_words={
        '紅': [('紅葉', 'こうよう', 'masa daun berubah warna')],
        '工': [('工事', 'こうじ', 'pekerjaan konstruksi')],
        '季': [('季節', 'きせつ', 'musim')],
        '節': [('季節', 'きせつ', 'musim')],
        '情': [('人情', 'にんじょう', 'kehangatan hati')],
    },
    dialog={
        'title': 'Menyambut musim daun merah di Kyoto',
        'intro': 'Memasuki musim gugur, Tanaka dan Rina membicarakan perubahan warna daun di pegunungan Kyoto dan latihan bahasa mereka.',
        'lines': [
            ('Tanaka', '寒くなるにつれてもみじが赤くなります'),
            ('Rina', '秋から十一月にかけて紅葉がきれいです'),
            ('Tanaka', '午前から昼にかけて雨が降ったそうです'),
            ('Rina', 'れんしゅうが増えるにつれて上手になります'),
        ],
        'questions': [
            ask('Kapan pemandangan daun merah (紅葉) paling indah di Kyoto?', 'Dari musim gugur sampai bulan November (秋から十一月にかけて).'),
            ask('Apa yang membuat daun momiji berubah merah?', 'Seiring udara semakin dingin (寒くなるにつれて).'),
        ],
    },
    culture=[
        (
            'Musim 紅葉 (momijigari) di kuil-kuil Kyoto',
            'Pada bulan 十一月, Kyoto memasuki puncak musim 紅葉 (perubahan warna daun musim gugur). Banyak kuil seperti Tofukuji, Eikando, dan Kiyomizudera membuka pencahayaan malam khusus untuk menikmati daun merah.',
        ),
        (
            'Beda kata もみじ dan 紅葉',
            'もみじ merujuk khusus pada daun pohon mapel Jepang yang memerah, sedangkan 紅葉 mencakup seluruh fenomena dedaunan musim gugur berubah warna merah dan kuning di pegunungan.',
        ),
    ],
    final=[
        read('寒くなるにつれてもみじが赤くなります'),
        read('秋から十一月にかけて紅葉がきれいです'),
        write('Tulis: "Seiring udara makin sejuk, gunungnya makin merah."', 'すずしくなるにつれて山が赤くなります'),
        kanji_write(('こうよう', '紅葉'), ('こうじ', '工事'), ('きせつ', '季節'), ('きせつ', '季節'), ('にんじょう', '人情')),
    ],
    can=[
        'menyatakan perubahan bertahap yang saling mengikuti dengan につれて',
        'menyebut rentang waktu atau tempat secara mengalir memakai から〜にかけて',
        'membaca dan menulis kanji 紅 工 季 節 情',
    ],
)
