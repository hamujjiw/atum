from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-136',
    series='Kyoto · Tahap 8 · Kampus Kyoto',
    goals=[
        'mengungkapkan perasaan atau sensasi tak tertahankan memakai V(て)／A(くて)しょうがない',
        'menyatakan dorongan spontan yang tak bisa ditahan dengan V(ない)ずにはいられない',
        'mengenal kosakata emosi gugup, tertawa, menangis, dan kepikiran',
        'membaca dan menulis 5 kanji N3: 笑 頂 箱 晩 漢',
    ],
    warmup=[
        fill('夜の山は怖いにきまっています', 'にきまっています', lead='Lengkapi:', hint='sudah pasti'),
        fill('この道は前にも歩いたきがします', 'きがします', lead='Lengkapi:', hint='rasanya'),
        fill('悲しい夢を見たきがします', '悲しい', lead='Lengkapi:', hint='sedih'),
    ],
    vocab=[
        ('Perasaan tak tertahan', ['kinchou', 'kininatte', 'kuyashii', 'urayamashii', 'mendoukusai', 'taikutsu', 'kanjou']),
        ('Reaksi spontan', ['warau', 'warawazuni', 'nakazuni', 'omowazu', 'ikari', 'kanashimi', 'odoroki']),
    ],
    trace=['warau', 'kinchou'],
    spell=['kininatte', 'nakazuni'],
    patterns=[
        Pattern(
            'te-shouganai',
            'V(て)／A(くて)しょうがない: ... banget, tidak tertahan',
            'A(くて) / V(て) + しょうがありません',
            examples=['寒くてしょうがありません', '試験の前はきんちょうしてしょうがありません'],
            body='Mirip *〜てたまらない*, pola *〜てしょうがありません* menyatakan perasaan, sensasi tubuh, atau kekhawatiran yang terasa sangat kuat sampai tidak bisa dibendung (*寒くてしょうがありません*, *眠くてしょうがありません*).',
            tips=[
                'しょうがない terdengar sedikit lebih santai dan spontan dalam percakapan dibanding たまらない, dan hanya dipakai untuk perasaan yang muncul alami.',
            ],
            exercise=[
                fill('寒くてしょうがありません', 'しょうがありません', hint='tidak tertahan / banget'),
                order('試験の前はきんちょうしてしょうがありません', ['試験の前は', 'きんちょうして', 'しょうがありません']),
                write('Tulis: "Ngantuk banget, tidak tertahan."', '眠くてしょうがありません'),
            ],
        ),
        Pattern(
            'zuni-wa-irarenai',
            'V(ない)ずにはいられない: tidak bisa menahan diri untuk tidak ...',
            'V(akar ない) + ずにはいられません',
            examples=['面白いから笑わずにはいられません', '友達に言わずにはいられません'],
            body='Pola *〜ずにはいられません* menunjukkan dorongan batin atau emosi yang begitu kuat sehingga pembicara *tidak bisa menahan diri* untuk melakukannya ("saking lucunya, tak bisa menahan tawa").',
            tips=[
                'Ingat sambungannya: ubah kata kerja ke akar bentuk ない lalu tempel ずにはいられません (笑う → 笑わずにはいられません).',
            ],
            exercise=[
                fill('面白いから笑わずにはいられません', 'ずにはいられません', hint='tidak bisa menahan diri'),
                order('友達に言わずにはいられません', ['友達に', '言わずに', 'はいられません']),
                write('Tulis: "Film sedih, saya tidak bisa tidak menangis."', '悲しい映画でなかずにはいられません'),
            ],
        ),
    ],
    kanji_words={
        '笑': [('笑う', 'わらう', 'tertawa')],
        '頂': [('頂上', 'ちょうじょう', 'puncak')],
        '箱': [('箱', 'はこ', 'kotak')],
        '晩': [('今晩', 'こんばん', 'malam ini')],
        '漢': [('漢じ', 'かんじ', 'kanji')],
    },
    dialog={
        'title': 'Musim dingin Kyoto dan gugup sebelum ujian',
        'intro': 'Sambil menghangatkan diri di kafe Kyoto, Yuki dan Rina mengobrol tentang udara dingin, rasa gugup sebelum ujian, dan film seru.',
        'lines': [
            ('Yuki', '寒くてしょうがありません'),
            ('Rina', '試験の前はきんちょうしてしょうがありません'),
            ('Rina', '眠くてしょうがありません'),
            ('Yuki', '面白いから笑わずにはいられません'),
            ('Rina', '友達に言わずにはいられません'),
        ],
        'questions': [
            ask('Dua hal apa yang membuat Rina merasa tak tertahan dengan 〜てしょうがありません?', 'Gugup sebelum ujian (きんちょうしてしょうがありません) dan sangat mengantuk (眠くてしょうがありません).'),
            ask('Kenapa Yuki tidak bisa menahan tawa?', 'Karena lucu / menarik (面白いから).'),
        ],
    },
    culture=[
        (
            'Dingin menusuk tulang di lembah Kyoto',
            'Karena Kyoto dikelilingi pegunungan di tiga sisi, musim dinginnya terasa dingin menusuk (disebut "sokobie") meskipun salju tidak selalu tebal. Orang sering mengeluh 寒くてしょうがありません saat berjalan pagi.',
        ),
        (
            'Doa kelulusan ujian di kuil Kyoto',
            'Menjelang musim ujian masuk sekolah atau JLPT, banyak pelajar di Kyoto mengunjungi Kuil Kitano Tenmangu (kuil dewa ilmu pengetahuan) untuk membeli jimat doa agar tenang dan tidak terlalu きんちょう.',
        ),
    ],
    final=[
        read('試験の前はきんちょうしてしょうがありません'),
        read('面白いから笑わずにはいられません'),
        write('Tulis: "Dingin banget, tidak tertahan."', '寒くてしょうがありません'),
        kanji_write(('わらう', '笑う'), ('ちょうじょう', '頂上'), ('はこ', '箱'), ('こんばん', '今晩')),
    ],
    can=[
        'mengungkapkan perasaan atau sensasi sangat kuat memakai 〜てしょうがありません',
        'menyatakan dorongan spontan yang tak tertahan memakai V(ない)ずにはいられません',
        'membaca dan menulis kanji 笑 頂 箱 晩 漢',
    ],
)
