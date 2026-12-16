from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-64',
    series='Okayama · Tahap 8 · Cuaca dan hari sial',
    goals=[
        'menceritakan tindakan orang lain yang ditujukan padamu memakai bentuk pasif NにVられました',
        'menceritakan kejadian tak enak yang merugikan (pasif meiwaku) seperti 雨に降られました dan あしをふまれました',
        'mengungkapkan rasa kaget, kesal, dan lega memakai びっくりする, ひどい, dan ほっとしました',
        'membaca dan menulis 4 kanji: 落 怒 褒 盗',
    ],
    warmup=[
        fill('雲が多いし、風が強いみたいです', 'みたいです', lead='Lengkapi:', hint='sepertinya'),
        fill('どうやら夜に雪が降ったようです', 'ようです', lead='Lengkapi:', hint='tampaknya'),
        fill('今日のカフェは空いているようです', '空いている', lead='Lengkapi:', hint='sedang sepi'),
    ],
    vocab=[
        ('Kata kerja dasar', ['okoru-v', 'homeru-v', 'sasou-v', 'shikaru-v', 'tanomu-v', 'fumu-v', 'waru-v', 'kowasu-v', 'nusumu-v']),
        ('Bentuk pasif langsung', ['homeraremashita', 'okoraremashita', 'shikararemashita', 'sasowaremashita', 'tanomaremashita', 'warawaremashita']),
        ('Pasif kejadian tak enak', ['furaremashita', 'fumaremashita', 'osaremashita', 'nusumaremashita', 'kowasaremashita', 'wararemashita', 'nakaremashita', 'nuremashita']),
        ('Situasi dan perasaan', ['manindensha', 'hotto-suru', 'hotto-shimashita', 'bikkuri-suru', 'saiaku', 'hidoi-a', 'meiwaku']),
    ],
    trace=[],
    spell=['hidoi-a', 'saiaku'],
    patterns=[
        Pattern(
            'ukemi',
            'N(pelaku)にV(pasif)られました: dikenai perbuatan orang lain',
            '(saya は) + pelaku + に + V(pasif)られました',
            examples=[
                '先生に褒められました',
                '先生に怒られました',
                '友だちに祭りへさそわれました',
            ],
            body='Bentuk pasif menceritakan kejadian dari sudut pandang *orang yang dikenai tindakan* ("saya dipuji / '
                 'dimarahi / diajak"). Untuk golongan I, ubah vokal akhir *u* menjadi *a* lalu tambah *れます* '
                 '(*怒る → 怒られました*, *さそう → さそわれました*). Untuk golongan II, ganti る dengan *られます* '
                 '(*褒める → 褒められました*). Pelakunya ditandai dengan partikel *に*.',
            tips=[
                'Pelaku pada kalimat pasif selalu memakai に (先生に褒められました), bukan ✗{先生が褒められました}.',
                'Untuk kata kerja berakhiran う seperti さそう, bunyi う berubah menjadi わ (bukan あ): さそわれました.',
            ],
            exercise=[
                fill('先生に褒められました', 'に', hint='oleh (pelaku pasif)'),
                order('先生に怒られました', ['先生', 'に', '怒られました']),
                write('Tulis: "Saya diajak teman pergi ke festival."', '友だちに祭りへさそわれました'),
            ],
        ),
        Pattern(
            'ukemi-meiwaku',
            'NにNをV(pasif)られました・雨に降られました: pasif merugikan',
            'penyebab + に + (bagian / benda + を) + V(pasif)られました',
            examples=[
                '道で雨に降られました',
                'まんいんでんしゃで人にあしをふまれました',
                'まんいんでんしゃでおされました。ひどいです',
            ],
            body='Keunikan bahasa Jepang adalah *pasif merugikan* (めいわく) untuk menceritakan kejadian sial yang '
                 'mengganggumu — bahkan dengan kata kerja intransitif seperti hujan (*雨に降られました* = "kehujanan"). '
                 'Bila mengenai bagian tubuh atau barang milikmu, benda itu tetap memakai *を* (*人にあしをふまれました*).',
            tips=[
                'Jangan menghilangkan を saat menyebut bagian yang kena: 人にあしをふまれました ("kaki saya terinjak orang").',
                '道で雨に降られました menekankan rasa repot/basah karena hujan, berbeda dari kalimat biasa yang sekadar menyebut hujan turun.',
            ],
            exercise=[
                fill('道で雨に降られました', '降られました', hint='kehujanan'),
                order('まんいんでんしゃで人にあしをふまれました', ['まんいんでんしゃ', 'で', '人', 'に', 'あし', 'を', 'ふまれました']),
                write('Tulis: "Saya kehujanan di jalan."', '道で雨に降られました'),
            ],
        ),
    ],
    kanji_words={
        '落': [('落とす', 'おとす', 'menjatuhkan'), ('落として', 'おとして', 'menjatuhkan (bentuk て)')],
        '怒': [('怒る', 'おこる', 'marah, memarahi'), ('怒られました', 'おこられました', 'dimarahi')],
        '褒': [('褒める', 'ほめる', 'memuji'), ('褒められました', 'ほめられました', 'dipuji')],
        '盗': [('盗む', 'ぬすむ', 'mencuri'), ('盗まれました', 'ぬすまれました', 'dicuri')],
    },
    dialog={
        'title': 'Hari sial yang berakhir lega',
        'intro': 'Rina bercerita kepada Tanaka tentang rentetan kejadian sial di perjalanan, tapi akhirnya ada kabar baik.',
        'lines': [
            ('Rina', '道で雨に降られました'),
            ('Rina', 'まんいんでんしゃで人にあしをふまれました'),
            ('Tanaka', 'しゅくだいを忘れて、先生にしかられました'),
            ('Rina', '先生に褒められましたから、ほっとしました'),
            ('Tanaka', '友だちに祭りへさそわれました'),
        ],
        'questions': [
            ask('Dua kejadian tak enak apa yang dialami Rina di perjalanan?', 'Kehujanan di jalan (雨に降られました) dan kakinya terinjak orang di kereta penuh sesak.'),
            ask('Apa yang akhirnya membuat Rina merasa lega?', 'Ia dipuji oleh guru (先生に褒められましたから、ほっとしました).'),
        ],
    },
    culture=[
        (
            'Etika di まんいんでんしゃ (kereta penuh)',
            'Saat naik kereta jam berangkat kerja atau sekolah di Jepang, penumpang biasanya memeluk tas ransel di '
            'depan dada dan mengecilkan volume suara agar tidak menimbulkan めいわく (gangguan) bagi penumpang lain.',
        ),
        (
            'Konsep めいわく dalam bahasa sehari-hari',
            'Orang Jepang sangat peka terhadap perasaan terganggu (めいわく). Itulah sebabnya bentuk pasif seperti '
            '雨に降られました ("kehujanan") atau あしをふまれました ("kaki terinjak") sangat alami dipakai untuk bercerita.',
        ),
    ],
    final=[
        read('先生に褒められましたから、ほっとしました'),
        read('まんいんでんしゃで人にあしをふまれました'),
        write('Tulis: "Saya dimarahi oleh guru."', '先生に怒られました'),
        kanji_write(('おとす', '落とす'), ('おこる', '怒る'), ('ほめる', '褒める'), ('ぬすむ', '盗む')),
    ],
    can=[
        'menceritakan kejadian yang menimpamu memakai bentuk pasif NにVられました',
        'memakai pasif merugikan untuk situasi seperti 雨に降られました dan あしをふまれました',
        'membaca dan menulis kanji 落 怒 褒 盗',
    ],
)
