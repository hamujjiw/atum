from bukukit import Book, Pattern, ask, fill, order, read, write

BOOK = Book(
    'paw-09',
    series='Fukuoka · Tahap 5 · Sekitarmu',
    goals=[
        'menyebut keberadaan benda mati dan ruangan dengan あります',
        'menyebut keberadaan orang dan hewan dengan います',
        'bertanya "apakah ada ...?" dengan ありますか dan いますか',
        'menyebut fasilitas yang ada di kamar atau rumah',
    ],
    warmup=[
        fill('そのかばんはじょうぶです', 'じょうぶ', lead='Lengkapi:', hint='kuat'),
        fill('その店はどんな店ですか', 'どんな', lead='Lengkapi:', hint='seperti apa'),
        fill('この店はラーメンがおいしいです', 'が', lead='Isi partikel:', hint='ramennya enak'),
    ],
    vocab=[
        ('Ada (benda dan makhluk)', ['be-thing', 'aru-masu', 'be-alive', 'iru-masu']),
        ('Bagian rumah', ['house', 'apartment', 'room', 'kitchen', 'bath', 'toilet', 'entrance', 'garden', 'window', 'door', 'stairs']),
        ('Perabot kamar', ['bed', 'table', 'tv', 'fridge']),
        ('Orang dan hewan', ['boy', 'girl', 'cat', 'dog', 'bird']),
    ],
    trace=['room', 'house', 'cat'],
    trace_extra={'room': 1},
    spell=['window', 'garden', 'dog', 'bird'],
    patterns=[
        Pattern(
            'aru',
            'Nがあります: ada (benda mati, perabot, ruangan)',
            'benda / ruangan + が + あります',
            examples=['テレビがあります', 'ベッドがあります', 'おふろがありますか', 'はい、あります', 'この部屋は窓があります'],
            body='Bahasa Indonesia memakai satu kata "ada" untuk semua hal. Bahasa Jepang membedakannya: untuk *benda mati, '
                 'perabot, dan ruangan*, selalu pakai *あります* (dari *ある*), didahului partikel *が*.',
            tips=[
                'Jangan memakai います untuk benda mati atau ruangan: ✗{テレビがいます} → テレビがあります.',
                'Untuk bertanya keberadaan, cukup tambahkan か: トイレがありますか.',
            ],
            exercise=[
                fill('テレビがあります', 'が', hint='partikel keberadaan'),
                fill('おふろがありますか', 'ありますか', hint='apakah ada'),
                order('この部屋は窓があります', ['この部屋', 'は', '窓', 'が', 'あります']),
                write('Tulis: "Ada taman."', 'にわがあります'),
            ],
        ),
        Pattern(
            'iru',
            'Nがいます: ada (orang dan hewan)',
            'orang / hewan + が + います',
            examples=['ねこがいます', 'いぬがいます', '男の子がいます', 'いぬがいますか', 'はい、います'],
            body='Untuk *orang dan hewan* (makhluk hidup yang bergerak sendiri), pakai *います* (dari *いる*). Partikelnya '
                 'tetap sama, yaitu *が*.',
            tips=[
                'Kucing dan anjing adalah makhluk hidup, jadi pakai います, bukan ✗{ねこがあります}.',
            ],
            exercise=[
                fill('ねこがいます', 'います', hint='ada (makhluk hidup)'),
                fill('女の子がいます', '女の子', hint='anak perempuan'),
                order('いぬがいますか', ['いぬ', 'が', 'いますか']),
                write('Tulis: "Ada burung."', 'とりがいます'),
            ],
        ),
    ],
    kanji_words={},
    dialog={
        'title': 'Melihat kamar baru',
        'intro': 'Rina baru pindah ke kamar sewa di Fukuoka dan menceritakan isinya ke Tanaka.',
        'lines': [
            ('Tanaka', 'おふろがありますか'),
            ('Rina', 'はい、あります'),
            ('Rina', 'この部屋は窓があります'),
            ('Tanaka', 'トイレがありますか'),
            ('Tanaka', 'ねこがいますか'),
            ('Rina', 'はい、います'),
        ],
        'questions': [
            ask('Fasilitas apa saja yang dimiliki kamar Rina?', 'Kamar mandi (おふろ) dan jendela (窓).'),
            ask('Apakah ada kucing di tempat Rina?', 'Ya, ada (はい、います).'),
            ask('Kenapa untuk おふろ memakai あります sedangkan untuk ねこ memakai います?', 'おふろ adalah benda/ruangan (あります), sedangkan ねこ adalah hewan (います).'),
        ],
    },
    culture=[
        (
            'Melepas sepatu di げんかん',
            'Setiap rumah dan apartemen di Jepang punya げんかん (area masuk) yang lantainya sedikit lebih rendah. Sepatu '
            'selalu dilepas di sini sebelum melangkah masuk ke lantai utama.',
        ),
        (
            'Kamar mandi dan toilet terpisah',
            'Di banyak rumah Jepang, おふろ (kamar mandi untuk mandi dan berendam) dipisah ruangannya dari トイレ (toilet), '
            'jadi lebih nyaman dipakai bergantian oleh penghuni rumah.',
        ),
    ],
    final=[
        read('だいどころがあります'),
        read('男の子がいます'),
        write('Tulis: "Apakah ada kulkas?"', 'れいぞうこがありますか'),
        write('Tulis: "Ada anjing."', 'いぬがいます'),
    ],
    can=[
        'membedakan あります untuk benda/ruangan dan います untuk orang/hewan',
        'menyebut dan menanyakan fasilitas rumah dalam bahasa Jepang',
        'membuat kalimat Nがあります dan Nがいます dengan partikel が yang tepat',
    ],
    minutes=35,
)
