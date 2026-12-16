from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-46',
    series='Hiroshima · Tahap 11 · Waktu dan saling bantu',
    goals=[
        'membedakan arah memberi dan menerima memakai あげる, もらう, dan くれる',
        'menyatakan membantu atau meminta bantuan memakai Vてあげる dan Vてもらう',
        'mengungkapkan rasa terima kasih atas kebaikan orang lain memakai NがVてくれます',
        'membaca dan menulis 3 kanji: 父 母 友',
    ],
    warmup=[
        fill('さびしい時、かぞくに電話をします', '時', lead='Lengkapi:', hint='saat kesepian'),
        fill('このボタンをおすと、きっぷが出ます', 'おすと', lead='Lengkapi:', hint='kalau menekan'),
    ],
    vocab=[
        ('Hadiah dan terima kasih', ['various', 'chocolate', 'scarf-n', 'flower-bouquet', 'glad-v', 'glad-mashita', 'thanks-past']),
        ('Memberi dan menerima', ['give-v', 'give-masu', 'give-mashita', 'receive-v', 'receive-masu', 'receive-mashita', 'give-me-v', 'give-me-masu', 'give-me-mashita']),
        ('Bentuk て saling bantu', ['guide-v', 'guide-te', 'carry-te', 'buy-te', 'make-te', 'send-te']),
    ],
    trace=['give-v', 'give-me-v'],
    spell=['various', 'scarf-n', 'guide-te'],
    patterns=[
        Pattern(
            'give-receive',
            'あげる・もらう・くれる: arah memberi dan menerima',
            'pemberiは/が + (penerimaに) + bendaを + あげる / くれる · penerimaは + pemberiに + bendaを + もらう',
            examples=[
                '私は母にはなたばをあげました',
                '私は父にカメラをもらいました',
                'おばあさんがおかしをくれました',
            ],
            body='*あげます* = memberi ke orang lain; *くれます* = orang lain memberi *kepada saya*; *もらいます* = '
                 'menerima dari seseorang (*に*).',
            tips=[
                'Jangan pakai あげる saat orang lain memberi kepadamu: bukan ✗{母が私にマフラーをあげました}, melainkan 母がマフラーをくれました.',
            ],
            exercise=[
                fill('私は母にはなたばをあげました', 'あげました', hint='memberi'),
                write('Tulis: "Ibu memberi saya syal."', '母がマフラーをくれました'),
            ],
        ),
        Pattern(
            'te-ageru-morau',
            'Vてあげる・Vてもらう: melakukan untuk dan menerima bantuan',
            'V bentuk て + あげます (melakukan untuk) / もらいます (menerima bantuan dari に)',
            examples=[
                '私は友だちにかさを貸してあげました',
                '私は先生にかんじをおしえてもらいました',
            ],
            body='Setelah bentuk *て*, *Vてあげます* berarti membantu orang lain, sedangkan *Vて + もらいます* '
                 'berarti menerima bantuan dari seseorang (*に*).',
            tips=[
                'Hindari memakai Vてあげます langsung kepada guru atau atasan.',
            ],
            exercise=[
                fill('私は友だちにかさを貸してあげました', 'あげました', hint='untuk teman'),
                order('私は先生にかんじをおしえてもらいました', ['私は', '先生に', 'かんじを', 'おしえてもらいました']),
            ],
        ),
        Pattern(
            'te-kureru',
            'NがVてくれます: berterima kasih atas kebaikan orang lain',
            'orang baik + が + V bentuk て + くれます / くれました',
            examples=[
                '先生が日本語をおしえてくれました',
                '友だちが荷物を持ってくれました',
                'ひろしまの友だちがみやじまを案内してくれました',
            ],
            body='Saat orang lain berbuat baik kepada kita, tandai pelakunya dengan *が* lalu akhiri dengan '
                 '*Vてくれました* (sering diikuti *ありがとうございました*).',
            tips=[
                'Pelaku pada Vてくれます memakai が, sedangkan sumber bantuan pada Vてもらう memakai に.',
            ],
            exercise=[
                fill('先生が日本語をおしえてくれました', 'くれました', hint='mengajari saya'),
                order('友だちが荷物を持ってくれました', ['友だちが', '荷物を', '持って', 'くれました']),
            ],
        ),
    ],
    kanji_words={
        '父': [('父', 'ちち', 'ayah saya')],
        '母': [('母', 'はは', 'ibu saya')],
        '友': [('友達', 'ともだち', 'teman')],
    },
    dialog={
        'title': 'Kebaikan teman dan keluarga di Hiroshima',
        'intro': 'Tanaka mengagumi syal Rina dan mendengar cerita orang-orang baik yang membantu Rina selama di Hiroshima.',
        'lines': [
            ('Tanaka', 'だれにこのマフラーをもらいましたか'),
            ('Rina', '母にもらいました'),
            ('Tanaka', 'だれが日本語をおしえてくれましたか'),
            ('Rina', '先生が日本語をおしえてくれました'),
            ('Rina', 'いろいろおしえてくれて、ありがとうございました'),
        ],
        'questions': [
            ask('Dari siapa Rina menerima syalnya?', 'Dari ibunya (母にもらいました).'),
            ask('Siapa yang mengajari Rina bahasa Jepang?', 'Guru (先生).'),
        ],
    },
    culture=[
        (
            'Budaya saling memberi hadiah (プレゼント dan おみやげ)',
            'Di Jepang, memberi チョコレート, はなたば, atau oleh-oleh perjalanan adalah cara hangat menjaga '
            'kedekatan dengan teman dan tetangga. Penerima biasanya membalas dengan rasa terima kasih yang tulus.',
        ),
        (
            'Nuansa terima kasih dalam Vてくれて、ありがとうございました',
            'Saat berpisah atau berterima kasih atas kebaikan yang sudah berlalu, bentuk lampau ありがとうございました '
            'terasa lebih penuh penghargaan dibandingkan ucapan terima kasih biasa.',
        ),
    ],
    final=[
        read('母がばんごはんを作ってくれました'),
        read('友だちが荷物を持ってくれました'),
        write('Tulis: "Saya menerima hadiah dari teman."', '友だちにプレゼントをもらいました'),
        kanji_write(('ちち', '父'), ('はは', '母'), ('ともだち', '友だち')),
    ],
    can=[
        'membedakan arah memberi dan menerima dengan あげる, もらう, dan くれる',
        'menceritakan bantuan dengan Vてあげる, Vてもらう, dan Vてくれます',
        'berterima kasih atas kebaikan orang lain dengan alami',
        'membaca dan menulis kanji 父 母 友',
    ],
)
